package ai.story;

import ai.AiAssistantMode;
import ai.AiChatResult;
import ai.AiCredentialStore;
import ai.AiGateway;
import ai.AiProviderException;
import ai.AiProviderId;
import campaign.Campaign;
import io.quarkus.security.Authenticated;
import io.quarkus.security.identity.SecurityIdentity;
import io.smallrye.common.annotation.Blocking;
import io.smallrye.mutiny.Multi;
import io.smallrye.mutiny.infrastructure.Infrastructure;
import jakarta.inject.Inject;
import jakarta.ws.rs.Consumes;
import jakarta.ws.rs.GET;
import jakarta.ws.rs.NotAuthorizedException;
import jakarta.ws.rs.POST;
import jakarta.ws.rs.Path;
import jakarta.ws.rs.PathParam;
import jakarta.ws.rs.Produces;
import jakarta.ws.rs.core.MediaType;
import org.eclipse.microprofile.config.inject.ConfigProperty;
import org.jboss.logging.Logger;
import org.jboss.resteasy.reactive.RestStreamElementType;
import security.SecurityIdentityService;

import java.util.ArrayList;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.Set;
import java.util.concurrent.ConcurrentHashMap;
import java.util.concurrent.ExecutionException;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;
import java.util.concurrent.Future;
import java.util.concurrent.TimeUnit;
import java.util.concurrent.TimeoutException;
import java.util.concurrent.atomic.AtomicBoolean;

/**
 * Story-Generator der Kampagnenseite (nur DM, eigener KI-Schlüssel):
 * <ul>
 *     <li>{@code POST generate}: baut den Auftrag aus Kampagne + Story-Wiki und streamt den Entwurf (SSE).</li>
 *     <li>{@code POST check}: Originalitäts-Check mit günstigem Modell und Websuche (SSE mit Keep-Alive,
 *     damit Cloudflare und Ingress lange Suchen nicht abbrechen).</li>
 * </ul>
 * Nichts davon speichert etwas: Story und Wiki ändert der DM selbst (DEC-006).
 */
@Path("/api/campaign/{campaignId}/story-ai")
@Authenticated
@Blocking
public class StoryAiResource {

    private static final Logger LOG = Logger.getLogger(StoryAiResource.class);

    /** Läuft pro Nutzer schon eine Generierung bzw. ein Check? Schutz vor Doppelklicks und Kosten. */
    static final Set<String> RUNNING = ConcurrentHashMap.newKeySet();
    private static final ExecutorService CHECK_EXECUTOR = Executors.newVirtualThreadPerTaskExecutor();
    static final long KEEPALIVE_SECONDS = 10;
    private static final int MAX_CHECK_INPUT_CHARS = 20000;

    @ConfigProperty(name = "dicekeeper.ai.enabled", defaultValue = "true")
    boolean enabled;

    @ConfigProperty(name = "dicekeeper.ai.story.max-prompt-chars", defaultValue = "60000")
    int maxPromptChars;

    @Inject
    AiGateway gateway;

    @Inject
    AiCredentialStore credentials;

    @Inject
    OriginalityCheckService checker;

    @Inject
    SecurityIdentityService securityIdentityService;

    @Inject
    SecurityIdentity securityIdentity;

    public record GenerateRequest(String provider, String model, String kind, String wish, List<String> avoid) {
    }

    public record CheckRequest(String provider, String text) {
    }

    /**
     * Ereignis im Stream. type: context | delta | done | wait | result | error.
     */
    public record StreamEvent(String type, String text, String stopReason, Long inputTokens, Long outputTokens,
                              Integer wikiPages, Integer wikiPagesInFull, OriginalityResult result) {

        static StreamEvent context(StoryPromptBuilder.Prompt prompt, StoryKind kind) {
            return new StreamEvent("context", kind.name(), null, null, null,
                    prompt.wikiPages(), prompt.wikiPagesInFull(), null);
        }

        static StreamEvent delta(String text) {
            return new StreamEvent("delta", text, null, null, null, null, null, null);
        }

        static StreamEvent done(AiChatResult result) {
            return new StreamEvent("done", null, result.stopReason(), result.inputTokens(), result.outputTokens(),
                    null, null, null);
        }

        static StreamEvent waiting() {
            return new StreamEvent("wait", null, null, null, null, null, null, null);
        }

        static StreamEvent result(OriginalityResult result) {
            return new StreamEvent("result", null, null, null, null, null, null, result);
        }

        static StreamEvent error(String message) {
            return new StreamEvent("error", message, null, null, null, null, null, null);
        }
    }

    @GET
    @Path("info")
    @Produces(MediaType.APPLICATION_JSON)
    public Map<String, Object> info(@PathParam("campaignId") Long campaignId) {
        requireEnabled();
        requireDm(campaignId);
        List<Map<String, Object>> kinds = new ArrayList<>();
        for (StoryKind kind : StoryKind.values()) {
            Map<String, Object> entry = new LinkedHashMap<>();
            entry.put("id", kind.name());
            entry.put("storyLimit", kind.storyLimit());
            entry.put("replacesStory", kind.replacesStory());
            kinds.add(entry);
        }
        Map<String, Object> checkModels = new LinkedHashMap<>();
        for (AiProviderId id : AiProviderId.values()) {
            checkModels.put(id.key(), checker.modelFor(id));
        }
        Map<String, Object> payload = new LinkedHashMap<>();
        payload.put("kinds", kinds);
        payload.put("checkModels", checkModels);
        payload.put("checkMaxSearches", checker.maxSearches());
        payload.put("maxWishChars", StoryPromptBuilder.MAX_WISH_CHARS);
        payload.put("wikiTitleMax", StoryWikiPage.TITLE_MAX_LENGTH);
        payload.put("wikiContentMax", StoryWikiPage.CONTENT_MAX_LENGTH);
        return payload;
    }

    @POST
    @Path("generate")
    @Consumes(MediaType.APPLICATION_JSON)
    @Produces(MediaType.SERVER_SENT_EVENTS)
    @RestStreamElementType(MediaType.APPLICATION_JSON)
    public Multi<StreamEvent> generate(@PathParam("campaignId") Long campaignId, GenerateRequest request) {
        requireEnabled();
        String subject = subject();
        Campaign campaign = requireDm(campaignId);
        if (request == null) {
            throw StoryAccess.error(400, "Anfrage fehlt.");
        }
        AiProviderId provider = parseProvider(request.provider());
        String apiKey = apiKey(subject, provider);
        String model = request.model() == null ? "" : request.model().trim();
        if (model.isEmpty() || model.length() > 120) {
            throw StoryAccess.error(400, "Kein Modell gewählt.");
        }
        StoryKind kind = StoryKind.parse(request.kind());
        if (kind == null) {
            throw StoryAccess.error(400, "Unbekannte Art.");
        }
        String wish = request.wish() == null ? "" : request.wish();
        if (wish.length() > StoryPromptBuilder.MAX_WISH_CHARS) {
            throw StoryAccess.error(400, "Der Wunsch ist zu lang (max. " + StoryPromptBuilder.MAX_WISH_CHARS + " Zeichen).");
        }
        StoryPromptBuilder.Prompt prompt = StoryPromptBuilder.build(
                new StoryPromptBuilder.CampaignContext(campaign.name, campaign.description, campaign.story),
                StoryWikiResource.pagesOf(campaignId),
                new StoryPromptBuilder.Task(kind, wish, request.avoid()),
                maxPromptChars - 1000);

        String lock = subject + ":generate";
        return Multi.createFrom().<StreamEvent>emitter(emitter -> {
            if (!RUNNING.add(lock)) {
                emitter.emit(StreamEvent.error("Es läuft schon eine Story-Generierung. Bitte warten oder abbrechen."));
                emitter.complete();
                return;
            }
            AtomicBoolean cancelled = new AtomicBoolean(false);
            emitter.onTermination(() -> cancelled.set(true));
            try {
                emitter.emit(StreamEvent.context(prompt, kind));
                AiChatResult result = gateway.streamPrompt(provider, apiKey, model, AiAssistantMode.STORY_GENERATION,
                        prompt.text(), text -> emitter.emit(StreamEvent.delta(text)), cancelled::get);
                emitter.emit(StreamEvent.done(result));
            } catch (AiProviderException e) {
                LOG.infof("Story-KI: Generierung mit %s/%s fehlgeschlagen (%s)", provider, model, e.getMessage());
                emitter.emit(StreamEvent.error(e.category().userMessage()));
            } catch (IllegalArgumentException e) {
                emitter.emit(StreamEvent.error(e.getMessage()));
            } catch (RuntimeException e) {
                LOG.warn("Story-KI: unerwarteter Fehler bei der Generierung", e);
                emitter.emit(StreamEvent.error("Unerwarteter Fehler auf dem Server."));
            } finally {
                RUNNING.remove(lock);
            }
            emitter.complete();
        }).runSubscriptionOn(Infrastructure.getDefaultWorkerPool());
    }

    @POST
    @Path("check")
    @Consumes(MediaType.APPLICATION_JSON)
    @Produces(MediaType.SERVER_SENT_EVENTS)
    @RestStreamElementType(MediaType.APPLICATION_JSON)
    public Multi<StreamEvent> check(@PathParam("campaignId") Long campaignId, CheckRequest request) {
        requireEnabled();
        String subject = subject();
        requireDm(campaignId);
        if (request == null || request.text() == null || request.text().isBlank()) {
            throw StoryAccess.error(400, "Kein Text zum Prüfen.");
        }
        if (request.text().length() > MAX_CHECK_INPUT_CHARS) {
            throw StoryAccess.error(400, "Der Text ist zu lang für die Prüfung.");
        }
        AiProviderId provider = parseProvider(request.provider());
        String apiKey = apiKey(subject, provider);
        String text = request.text();

        String lock = subject + ":check";
        return Multi.createFrom().<StreamEvent>emitter(emitter -> {
            if (!RUNNING.add(lock)) {
                emitter.emit(StreamEvent.error("Es läuft schon eine Prüfung."));
                emitter.complete();
                return;
            }
            AtomicBoolean cancelled = new AtomicBoolean(false);
            emitter.onTermination(() -> cancelled.set(true));
            Future<OriginalityResult> future = CHECK_EXECUTOR.submit(() -> checker.check(provider, apiKey, text));
            try {
                while (true) {
                    try {
                        emitter.emit(StreamEvent.result(future.get(KEEPALIVE_SECONDS, TimeUnit.SECONDS)));
                        break;
                    } catch (TimeoutException waiting) {
                        if (cancelled.get()) {
                            future.cancel(true);
                            break;
                        }
                        emitter.emit(StreamEvent.waiting());
                    }
                }
            } catch (ExecutionException e) {
                emitter.emit(StreamEvent.error(checkErrorMessage(e.getCause(), provider)));
            } catch (InterruptedException e) {
                Thread.currentThread().interrupt();
                future.cancel(true);
            } finally {
                RUNNING.remove(lock);
            }
            emitter.complete();
        }).runSubscriptionOn(Infrastructure.getDefaultWorkerPool());
    }

    private String checkErrorMessage(Throwable cause, AiProviderId provider) {
        if (cause instanceof AiProviderException ai) {
            LOG.infof("Story-KI: Originalitäts-Check mit %s fehlgeschlagen (%s)", provider, ai.getMessage());
            if (ai.category() == AiProviderException.Category.MODEL_NOT_FOUND
                    || ai.category() == AiProviderException.Category.PERMISSION_DENIED) {
                return "Das Prüfmodell " + checker.modelFor(provider)
                        + " oder die Websuche ist für diesen Schlüssel nicht freigeschaltet.";
            }
            return ai.category().userMessage();
        }
        LOG.warn("Story-KI: unerwarteter Fehler beim Originalitäts-Check", cause);
        return "Unerwarteter Fehler bei der Prüfung.";
    }

    private void requireEnabled() {
        if (!enabled) {
            throw StoryAccess.error(404, "KI-Funktionen sind auf diesem Server ausgeschaltet.");
        }
    }

    private Campaign requireDm(Long campaignId) {
        return StoryAccess.requireDmCampaign(campaignId, securityIdentityService.getCurrentPlayerId(securityIdentity));
    }

    private String subject() {
        String subject = securityIdentityService.getCurrentSubject(securityIdentity);
        if (subject == null || subject.isBlank()) {
            throw new NotAuthorizedException("Bearer");
        }
        return subject;
    }

    private String apiKey(String subject, AiProviderId provider) {
        return credentials.get(subject, provider)
                .orElseThrow(() -> StoryAccess.error(400, "Nicht mit " + provider.displayName()
                        + " verbunden. Bitte zuerst den eigenen API-Schlüssel verbinden."))
                .apiKey();
    }

    private static AiProviderId parseProvider(String raw) {
        try {
            return AiProviderId.parse(raw);
        } catch (IllegalArgumentException e) {
            throw StoryAccess.error(400, e.getMessage());
        }
    }
}
