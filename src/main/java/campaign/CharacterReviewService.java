package campaign;

import character.Character;
import jakarta.enterprise.context.ApplicationScoped;
import jakarta.inject.Inject;
import jakarta.transaction.Transactional;
import notification.Notification;
import player.Player;

import java.util.List;
import java.util.Map;

/**
 * The character review flow of a campaign, shared by the REST API and the MCP server:
 * a player submits a character, the DM approves or rejects it, the player resubmits.
 * Each step notifies the other side and updates everyone watching the campaign.
 */
@ApplicationScoped
public class CharacterReviewService {

    @Inject
    SseBroadcaster broadcaster;

    /** Assigns the character to the player's membership and submits it for DM approval. */
    @Transactional
    public CampaignPlayer submit(Long campaignId, Long playerId, Long characterId) {
        if (characterId == null) {
            throw CampaignActionException.invalid("characterId is required");
        }
        CampaignPlayer cp = membership(campaignId, playerId);
        if (cp == null) {
            throw CampaignActionException.notFound("Player not in campaign");
        }
        if ("DM".equals(cp.role)) {
            throw CampaignActionException.invalid("DM does not need to submit a character");
        }
        Character character = Character.findById(characterId);
        if (character == null) {
            throw CampaignActionException.notFound("Character not found");
        }

        cp.characterId = characterId;
        cp.characterStatus = "PENDING";
        cp.dmNotes = null; // Clear any previous rejection notes

        Campaign campaign = Campaign.findById(campaignId);
        Player player = Player.findById(playerId);
        new Notification(
                campaign.playerId, // DM's player ID
                "CHARACTER_SUBMITTED",
                "Character Submitted for Approval",
                CampaignService.displayName(player, playerId)
                        + " has submitted character '" + character.name + "' for your campaign '" + campaign.name + "'",
                campaignId,
                cp.id // CampaignPlayer ID for easy lookup
        ).persist();
        broadcastRoster(campaignId, "character_submitted", playerId);
        return cp;
    }

    /** Submits a rejected character again after the player changed it. */
    @Transactional
    public CampaignPlayer resubmit(Long campaignId, Long playerId) {
        CampaignPlayer cp = membership(campaignId, playerId);
        if (cp == null) {
            throw CampaignActionException.notFound("Player not in campaign");
        }
        if (!"REJECTED".equals(cp.characterStatus)) {
            throw CampaignActionException.invalid("Character was not rejected");
        }

        cp.characterStatus = "PENDING";

        Campaign campaign = Campaign.findById(campaignId);
        Player player = Player.findById(playerId);
        Character character = Character.findById(cp.characterId);
        new Notification(
                campaign.playerId,
                "CHARACTER_SUBMITTED",
                "Character Resubmitted",
                CampaignService.displayName(player, playerId)
                        + " has resubmitted character '" + character.name + "' for your campaign '" + campaign.name + "'",
                campaignId,
                cp.id
        ).persist();
        broadcastRoster(campaignId, "character_resubmitted", playerId);
        return cp;
    }

    /** Memberships whose character waits for the DM's decision. Only the DM may ask. */
    @Transactional
    public List<CampaignPlayer> pending(Long campaignId, Long dmPlayerId) {
        requireDm(campaignId, dmPlayerId, "Only the DM can view pending characters");
        return CampaignPlayer.list("campaignId = ?1 and characterStatus = 'PENDING'", campaignId);
    }

    @Transactional
    public CampaignPlayer approve(Long campaignId, Long membershipId, Long dmPlayerId) {
        requireDm(campaignId, dmPlayerId, "Only the DM can approve characters");
        CampaignPlayer playerCp = pendingMembership(campaignId, membershipId);

        playerCp.characterStatus = "APPROVED";
        playerCp.dmNotes = null;

        Campaign campaign = Campaign.findById(campaignId);
        Character character = Character.findById(playerCp.characterId);
        new Notification(
                playerCp.playerId,
                "CHARACTER_APPROVED",
                "Character Approved!",
                "Your character '" + character.name + "' has been approved for campaign '" + campaign.name + "'!",
                campaignId,
                playerCp.characterId
        ).persist();
        broadcastRoster(campaignId, "character_approved", playerCp.playerId);
        return playerCp;
    }

    @Transactional
    public CampaignPlayer reject(Long campaignId, Long membershipId, Long dmPlayerId, String notes) {
        requireDm(campaignId, dmPlayerId, "Only the DM can reject characters");
        CampaignPlayer playerCp = pendingMembership(campaignId, membershipId);

        playerCp.characterStatus = "REJECTED";
        playerCp.dmNotes = notes;

        Campaign campaign = Campaign.findById(campaignId);
        Character character = Character.findById(playerCp.characterId);
        new Notification(
                playerCp.playerId,
                "CHARACTER_REJECTED",
                "Character Needs Changes",
                "Your character '" + character.name + "' for campaign '" + campaign.name + "' needs some changes. Click to view DM notes.",
                campaignId,
                playerCp.characterId
        ).persist();
        broadcastRoster(campaignId, "character_rejected", playerCp.playerId);
        return playerCp;
    }

    private void requireDm(Long campaignId, Long playerId, String message) {
        CampaignPlayer cp = membership(campaignId, playerId);
        if (cp == null || !"DM".equals(cp.role)) {
            throw CampaignActionException.forbidden(message);
        }
    }

    private CampaignPlayer pendingMembership(Long campaignId, Long membershipId) {
        CampaignPlayer playerCp = membershipId == null ? null : CampaignPlayer.findById(membershipId);
        if (playerCp == null || !playerCp.campaignId.equals(campaignId)) {
            throw CampaignActionException.notFound("Campaign player not found");
        }
        if (!"PENDING".equals(playerCp.characterStatus)) {
            throw CampaignActionException.invalid("Character is not pending approval");
        }
        return playerCp;
    }

    static CampaignPlayer membership(Long campaignId, Long playerId) {
        return CampaignPlayer.find("campaignId = ?1 and playerId = ?2", campaignId, playerId).firstResult();
    }

    private void broadcastRoster(Long campaignId, String action, Long playerId) {
        broadcaster.broadcast(campaignId, "roster_updated", Map.of("action", action, "playerId", playerId));
    }
}
