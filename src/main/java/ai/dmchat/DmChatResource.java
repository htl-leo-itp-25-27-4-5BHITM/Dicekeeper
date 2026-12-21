package ai.dmchat;

import ai.AiChatMessage;
import ai.AiGateway;
import campaign.CampaignService;
import io.quarkus.security.Authenticated;
import io.quarkus.security.identity.SecurityIdentity;
import io.smallrye.common.annotation.Blocking;
import io.smallrye.mutiny.Multi;
import io.smallrye.mutiny.infrastructure.Infrastructure;
import jakarta.inject.Inject;
import jakarta.ws.rs.Consumes;
import jakarta.ws.rs.POST;
import jakarta.ws.rs.Path;
import jakarta.ws.rs.PathParam;
import jakarta.ws.rs.Produces;
import jakarta.ws.rs.WebApplicationException;
import jakarta.ws.rs.core.MediaType;
import jakarta.ws.rs.core.Response;
import org.jboss.resteasy.reactive.RestStreamElementType;
import security.SecurityIdentityService;

import java.util.List;
import java.util.Map;

@Path("/api/campaign/{campaignId}/game/dm-chat")
@Authenticated
@Blocking
public class DmChatResource {

    @Inject
    SecurityIdentity identity;

    @Inject
    SecurityIdentityService identityService;

    @Inject
    CampaignService campaigns;

    @Inject
    AiGateway ai;

    @Inject
    CodexDmChat codex;

    public record ChatRequest(List<AiChatMessage> messages) {}

    @POST
    @Consumes(MediaType.APPLICATION_JSON)
    @Produces(MediaType.SERVER_SENT_EVENTS)
    @RestStreamElementType(MediaType.APPLICATION_JSON)
    public Multi<CodexDmChat.Event> chat(@PathParam("campaignId") Long campaignId, ChatRequest request) {
        Long playerId = identityService.getCurrentPlayerId(identity);
        if (!"DM".equals(campaigns.roleOf(campaignId, playerId))) {
            throw error(403, "Der Chat ist nur für den Dungeon Master dieser Kampagne verfügbar.");
        }
        if (!codex.available()) {
            throw error(503, "Codex ist auf diesem Server noch nicht eingerichtet.");
        }

        List<AiChatMessage> conversation;
        try {
            conversation = ai.validateConversation(request == null ? null : request.messages());
        } catch (IllegalArgumentException e) {
            throw error(400, e.getMessage());
        }

        String subject = identityService.getCurrentSubject(identity);
        String chatGpt = codex.planToken(subject).orElseThrow(() ->
                error(409, "Für dein Dicekeeper-Konto ist keine gültige ChatGPT-Freigabe hinterlegt."));
        String dicekeeper = codex.mcpToken(identity, subject).orElseThrow(() ->
                error(409, "Deiner Dicekeeper-Anmeldung fehlt der Kampagnenzugriff für Codex. Bitte melde dich erneut an."));
        var access = new CodexDmChat.Access(chatGpt, dicekeeper);
        return Multi.createFrom().<CodexDmChat.Event>emitter(emitter ->
                codex.stream(campaignId, conversation, access, emitter))
                .runSubscriptionOn(Infrastructure.getDefaultWorkerPool());
    }

    private static WebApplicationException error(int status, String message) {
        return new WebApplicationException(Response.status(status)
                .type(MediaType.APPLICATION_JSON).entity(Map.of("error", message)).build());
    }
}
