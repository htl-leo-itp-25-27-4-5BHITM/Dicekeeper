package ai.story;

import campaign.Campaign;
import campaign.CampaignPlayer;
import jakarta.ws.rs.WebApplicationException;
import jakarta.ws.rs.core.MediaType;
import jakarta.ws.rs.core.Response;

import java.util.Map;

/**
 * Gemeinsame Prüfungen für Story-Wiki und Story-Generator: Kampagne muss existieren, der aktuelle
 * Spieler muss dort DM sein. Fehler kommen als JSON {"error": "..."}.
 */
final class StoryAccess {

    private StoryAccess() {
    }

    static Campaign requireDmCampaign(Long campaignId, Long currentPlayerId) {
        Campaign campaign = campaignId == null ? null : Campaign.<Campaign>findById(campaignId);
        if (campaign == null) {
            throw error(404, "Kampagne nicht gefunden.");
        }
        CampaignPlayer cp = CampaignPlayer.find("campaignId = ?1 and playerId = ?2", campaignId, currentPlayerId)
                .firstResult();
        if (cp == null || !"DM".equals(cp.role)) {
            throw error(403, "Nur der DM dieser Kampagne darf das.");
        }
        return campaign;
    }

    static WebApplicationException error(int status, String message) {
        return new WebApplicationException(Response.status(status)
                .type(MediaType.APPLICATION_JSON)
                .entity(Map.of("error", message))
                .build());
    }
}
