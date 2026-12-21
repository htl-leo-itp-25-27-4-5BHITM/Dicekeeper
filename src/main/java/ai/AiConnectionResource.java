package ai;

import io.quarkus.security.Authenticated;
import io.quarkus.security.identity.SecurityIdentity;
import io.smallrye.common.annotation.Blocking;
import jakarta.inject.Inject;
import jakarta.ws.rs.Consumes;
import jakarta.ws.rs.DELETE;
import jakarta.ws.rs.GET;
import jakarta.ws.rs.NotAuthorizedException;
import jakarta.ws.rs.POST;
import jakarta.ws.rs.Path;
import jakarta.ws.rs.PathParam;
import jakarta.ws.rs.Produces;
import jakarta.ws.rs.WebApplicationException;
import jakarta.ws.rs.core.MediaType;
import jakarta.ws.rs.core.Response;
import org.eclipse.microprofile.config.inject.ConfigProperty;
import org.jboss.logging.Logger;
import security.SecurityIdentityService;

import java.util.ArrayList;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;

/**
 * Verbindung mit dem eigenen KI-Schlüssel (BYOK) für die produktiven KI-Funktionen, z. B. den
 * Story-Generator. Gleicher Schlüsselspeicher wie die Testseite: nur im Arbeitsspeicher, TTL
 * dicekeeper.ai.key-ttl. Abschaltbar mit dicekeeper.ai.enabled=false (AI_ENABLED), dann 404.
 */
@Path("/api/ai")
@Authenticated
@Blocking
public class AiConnectionResource {

    private static final Logger LOG = Logger.getLogger(AiConnectionResource.class);

    @ConfigProperty(name = "dicekeeper.ai.enabled", defaultValue = "true")
    boolean enabled;

    @Inject
    AiGateway gateway;

    @Inject
    AiCredentialStore credentials;

    @Inject
    SecurityIdentityService securityIdentityService;

    @Inject
    SecurityIdentity securityIdentity;

    public record ConnectRequest(String provider, String apiKey) {
    }

    @GET
    @Path("status")
    @Produces(MediaType.APPLICATION_JSON)
    public Map<String, Object> status() {
        requireEnabled();
        String subject = subject();
        Map<String, Object> providers = new LinkedHashMap<>();
        for (AiProviderId id : AiProviderId.values()) {
            Map<String, Object> entry = new LinkedHashMap<>();
            entry.put("name", id.displayName());
            credentials.get(subject, id).ifPresentOrElse(key -> {
                entry.put("connected", true);
                entry.put("keyHint", key.hint());
                entry.put("connectedAt", key.connectedAt().toString());
            }, () -> entry.put("connected", false));
            providers.put(id.key(), entry);
        }
        return Map.of("providers", providers);
    }

    @POST
    @Path("connect")
    @Consumes(MediaType.APPLICATION_JSON)
    @Produces(MediaType.APPLICATION_JSON)
    public Response connect(ConnectRequest request) {
        requireEnabled();
        String subject = subject();
        AiProviderId provider = parseProvider(request == null ? null : request.provider());
        String apiKey = request.apiKey() == null ? "" : request.apiKey().trim();
        if (apiKey.length() < 20 || apiKey.length() > 300 || apiKey.chars().anyMatch(Character::isWhitespace)) {
            throw bad("Das sieht nicht nach einem gültigen API-Key aus.");
        }
        try {
            List<AiModelInfo> models = gateway.listModels(provider, apiKey);
            credentials.put(subject, provider, apiKey);
            return Response.ok(modelsPayload(provider, models)).build();
        } catch (AiProviderException e) {
            LOG.infof("KI: Verbinden mit %s fehlgeschlagen (%s)", provider, e.getMessage());
            return Response.status(e.category() == AiProviderException.Category.INVALID_KEY ? 400 : 502)
                    .type(MediaType.APPLICATION_JSON)
                    .entity(Map.of("error", e.category().userMessage()))
                    .build();
        }
    }

    @DELETE
    @Path("connect/{provider}")
    public Response disconnect(@PathParam("provider") String rawProvider) {
        requireEnabled();
        credentials.remove(subject(), parseProvider(rawProvider));
        return Response.noContent().build();
    }

    @GET
    @Path("models/{provider}")
    @Produces(MediaType.APPLICATION_JSON)
    public Response models(@PathParam("provider") String rawProvider) {
        requireEnabled();
        AiProviderId provider = parseProvider(rawProvider);
        String apiKey = credentials.get(subject(), provider)
                .orElseThrow(() -> bad("Nicht mit " + provider.displayName() + " verbunden."))
                .apiKey();
        try {
            return Response.ok(modelsPayload(provider, gateway.listModels(provider, apiKey))).build();
        } catch (AiProviderException e) {
            return Response.status(502).type(MediaType.APPLICATION_JSON)
                    .entity(Map.of("error", e.category().userMessage())).build();
        }
    }

    private void requireEnabled() {
        if (!enabled) {
            throw new WebApplicationException(Response.status(404)
                    .type(MediaType.APPLICATION_JSON)
                    .entity(Map.of("error", "KI-Funktionen sind auf diesem Server ausgeschaltet."))
                    .build());
        }
    }

    private String subject() {
        String subject = securityIdentityService.getCurrentSubject(securityIdentity);
        if (subject == null || subject.isBlank()) {
            throw new NotAuthorizedException("Bearer");
        }
        return subject;
    }

    static WebApplicationException bad(String message) {
        return new WebApplicationException(Response.status(400)
                .type(MediaType.APPLICATION_JSON)
                .entity(Map.of("error", message))
                .build());
    }

    private static AiProviderId parseProvider(String raw) {
        try {
            return AiProviderId.parse(raw);
        } catch (IllegalArgumentException e) {
            throw bad(e.getMessage());
        }
    }

    private Map<String, Object> modelsPayload(AiProviderId provider, List<AiModelInfo> models) {
        Map<String, Object> payload = new LinkedHashMap<>();
        payload.put("provider", provider.key());
        payload.put("models", new ArrayList<>(models));
        payload.put("defaultModel", gateway.preferredModel(provider, models));
        return payload;
    }
}
