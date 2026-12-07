package campaign;

import jakarta.enterprise.context.ApplicationScoped;
import jakarta.transaction.Transactional;
import player.Player;

import java.util.List;

/**
 * Shared campaign logic for the REST API and the MCP server, so both apply the same rules.
 */
@ApplicationScoped
public class CampaignService {

    /** Thrown when campaign input breaks a rule; the message is safe to show to the caller. */
    public static class CampaignValidationException extends RuntimeException {
        public CampaignValidationException(String message) {
            super(message);
        }
    }

    /**
     * Creates a campaign owned by the given player and makes that player its DM.
     * Only the editable fields of {@code input} are used; id, owner, maps and start state are ignored.
     */
    @Transactional
    public Campaign create(Campaign input, Long ownerPlayerId) {
        if (input == null || input.name == null || input.name.trim().isEmpty()) {
            throw new CampaignValidationException("Campaign name is required");
        }
        String error = CampaignValidation.validateMaxPlayerCount(input.maxPlayerCount);
        if (error == null) {
            error = CampaignValidation.validateStory(input.story);
        }
        if (error != null) {
            throw new CampaignValidationException(error);
        }
        if (ownerPlayerId == null || Player.findById(ownerPlayerId) == null) {
            throw new CampaignValidationException("Player with id " + ownerPlayerId + " not found");
        }

        input.id = null;
        input.playerId = ownerPlayerId;
        input.persist();

        CampaignPlayer dm = new CampaignPlayer(input.id, input.playerId, "DM");
        dm.persist();
        return input;
    }

    /** Campaigns the player belongs to, with their role in each (DM or player). */
    @Transactional
    public List<CampaignMembership> listForPlayer(Long playerId) {
        List<CampaignPlayer> memberships = CampaignPlayer.list("playerId", playerId);
        return memberships.stream()
                .map(membership -> {
                    Campaign campaign = Campaign.findById(membership.campaignId);
                    return campaign == null ? null : new CampaignMembership(campaign, membership.role);
                })
                .filter(java.util.Objects::nonNull)
                .toList();
    }

    /** The player's role in the campaign, or null if they are not a member. */
    @Transactional
    public String roleOf(Long campaignId, Long playerId) {
        CampaignPlayer membership = CampaignPlayer.find("campaignId = ?1 and playerId = ?2", campaignId, playerId)
                .firstResult();
        return membership == null ? null : membership.role;
    }

    public record CampaignMembership(Campaign campaign, String role) {
    }
}
