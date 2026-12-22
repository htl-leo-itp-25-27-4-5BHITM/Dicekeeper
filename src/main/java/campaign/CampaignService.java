package campaign;

import character.Character;
import com.fasterxml.jackson.annotation.JsonInclude;
import jakarta.enterprise.context.ApplicationScoped;
import jakarta.inject.Inject;
import jakarta.transaction.Transactional;
import player.Player;

import java.util.List;
import java.util.Objects;

/**
 * Shared campaign logic for the REST API and the MCP server, so both apply the same rules.
 */
@ApplicationScoped
public class CampaignService {

    public static final int DESCRIPTION_MAX_LENGTH = 1000;

    /** Thrown when campaign input breaks a rule; the message is safe to show to the caller. */
    public static class CampaignValidationException extends CampaignActionException {
        public CampaignValidationException(String message) {
            super(400, message);
        }
    }

    @Inject
    SseBroadcaster broadcaster;

    @Inject
    GameState gameState;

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

    /**
     * Applies the non-null fields of {@code changes} to a campaign the requester owns (its DM),
     * and tells everyone watching the campaign. Throws {@link CampaignActionException} otherwise.
     */
    @Transactional
    public Campaign update(Long campaignId, Long requesterId, Campaign changes) {
        if (changes == null) {
            throw new CampaignValidationException("Campaign update is required");
        }
        Campaign existing = Campaign.findById(campaignId);
        if (existing == null) {
            throw CampaignActionException.notFound("Campaign with id " + campaignId + " not found");
        }
        if (existing.playerId == null || !existing.playerId.equals(requesterId)) {
            throw CampaignActionException.forbidden("Only the DM can update this campaign");
        }
        String error = CampaignValidation.validateMaxPlayerCount(changes.maxPlayerCount);
        if (error == null) {
            error = CampaignValidation.validateStory(changes.story);
        }
        if (error != null) {
            throw new CampaignValidationException(error);
        }

        if (changes.name != null) {
            existing.name = changes.name;
        }
        if (changes.description != null) {
            existing.description = changes.description;
        }
        if (changes.isPublic != null) {
            existing.isPublic = changes.isPublic;
        }
        if (changes.maxPlayerCount != null) {
            existing.maxPlayerCount = changes.maxPlayerCount;
        }
        if (changes.story != null) {
            existing.story = changes.story;
        }
        if (changes.started != null) {
            existing.started = changes.started;
        }

        broadcaster.broadcast(campaignId, "campaign_updated", new CampaignDTO(existing, false));
        if (Boolean.TRUE.equals(changes.started)) {
            broadcaster.broadcast(campaignId, "campaign_started", new CampaignDTO(existing, false));
        }
        return existing;
    }

    /**
     * Starts a campaign the requester is the DM of, like the "Kampagne starten" button: clears the
     * live game state from earlier runs (fog, turn, HP, dice; map points stay) and tells everyone.
     */
    @Transactional
    public Campaign start(Long campaignId, Long requesterId) {
        Campaign campaign = Campaign.findById(campaignId);
        if (campaign == null) {
            throw CampaignActionException.notFound("Campaign with id " + campaignId + " not found");
        }
        if (campaign.playerId == null || !campaign.playerId.equals(requesterId)) {
            throw CampaignActionException.forbidden("Only the DM can start this campaign");
        }
        if (Boolean.TRUE.equals(campaign.started)) {
            throw CampaignActionException.conflict("The campaign has already started");
        }
        GameState.CampaignGameState state = gameState.getOrCreate(campaignId);
        state.fogExploration = null;
        state.currentTurnPlayerId = null;
        state.playerHp.clear();
        state.playerMaxHp.clear();
        state.playerActive.clear();
        state.lastDiceRoll = null;
        campaign.started = true;

        broadcaster.broadcast(campaignId, "state_reset", state.snapshot(campaign.mapImagePath));
        broadcaster.broadcast(campaignId, "campaign_updated", new CampaignDTO(campaign, false));
        broadcaster.broadcast(campaignId, "campaign_started", new CampaignDTO(campaign, false));
        return campaign;
    }

    /** Adds a section at the end of the private story of a campaign the requester runs. */
    @Transactional
    public Campaign appendToStory(Long campaignId, Long requesterId, String text) {
        if (text == null || text.isBlank()) {
            throw new CampaignValidationException("Text to add must not be empty");
        }
        Campaign current = Campaign.findById(campaignId);
        if (current == null || !"DM".equals(roleOf(campaignId, requesterId))) {
            throw CampaignActionException.notFound("Campaign " + campaignId + " not found or you are not its DM");
        }
        String existing = current.story == null ? "" : current.story.stripTrailing();
        Campaign changes = new Campaign();
        changes.isPublic = null;
        changes.started = null;
        changes.story = existing.isEmpty() ? text.strip() : existing + "\n\n" + text.strip();
        return update(campaignId, requesterId, changes);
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
                .filter(Objects::nonNull)
                .toList();
    }

    /** Public campaigns that have not started yet, so players can find one to join. */
    @Transactional
    public List<Campaign> listJoinable() {
        return Campaign.<Campaign>list("isPublic = true and started = false order by id desc");
    }

    /** The player's role in the campaign, or null if they are not a member. */
    @Transactional
    public String roleOf(Long campaignId, Long playerId) {
        CampaignPlayer membership = CampaignPlayer.find("campaignId = ?1 and playerId = ?2", campaignId, playerId)
                .firstResult();
        return membership == null ? null : membership.role;
    }

    /**
     * The members of a campaign the requester belongs to. Rejection notes are only included
     * for the DM and for the member they are about.
     */
    @Transactional
    public List<Member> members(Long campaignId, Long requesterId) {
        String requesterRole = roleOf(campaignId, requesterId);
        if (requesterRole == null) {
            throw CampaignActionException.notFound("Campaign " + campaignId + " not found");
        }
        boolean requesterIsDm = "DM".equals(requesterRole);
        List<CampaignPlayer> memberships = CampaignPlayer.list("campaignId = ?1 order by id", campaignId);
        return memberships.stream().map(cp -> {
            Player player = Player.findById(cp.playerId);
            Character character = cp.characterId == null ? null : Character.findById(cp.characterId);
            boolean mayReadNotes = requesterIsDm || cp.playerId.equals(requesterId);
            return new Member(cp.id, cp.playerId, displayName(player, cp.playerId), cp.role,
                    cp.characterId, character == null ? null : character.name,
                    cp.characterStatus, mayReadNotes ? cp.dmNotes : null);
        }).toList();
    }

    /** Joins a public campaign as a player. */
    @Transactional
    public CampaignPlayer join(Long campaignId, Long playerId) {
        Campaign campaign = Campaign.findById(campaignId);
        if (campaign == null) {
            throw CampaignActionException.notFound("Campaign not found");
        }
        if (!Boolean.TRUE.equals(campaign.isPublic)) {
            throw CampaignActionException.forbidden("Campaign is not public");
        }
        if (Player.findById(playerId) == null) {
            throw CampaignActionException.notFound("Player not found");
        }
        if (CampaignPlayer.find("campaignId = ?1 and playerId = ?2", campaignId, playerId).firstResult() != null) {
            throw CampaignActionException.conflict("Player already in campaign");
        }
        if (campaign.maxPlayerCount != null) {
            long players = CampaignPlayer.find("campaignId = ?1 and role = 'PLAYER'", campaignId).count();
            if (players >= campaign.maxPlayerCount) {
                throw CampaignActionException.conflict("Campaign is full");
            }
        }

        CampaignPlayer cp = new CampaignPlayer(campaignId, playerId, "PLAYER");
        cp.persist();
        broadcaster.broadcast(campaignId, "roster_updated", java.util.Map.of("action", "joined", "playerId", playerId));
        return cp;
    }

    static String displayName(Player player, Long playerId) {
        if (player != null && player.username != null && !player.username.isBlank()) {
            return player.username;
        }
        return "Player " + playerId;
    }

    public record CampaignMembership(Campaign campaign, String role) {
    }

    /** A campaign member as other members may see them. Empty fields are left out of JSON. */
    @JsonInclude(JsonInclude.Include.NON_NULL)
    public record Member(Long membershipId, Long playerId, String playerName, String role, Long characterId,
                         String characterName, String characterStatus, String dmNotes) {
    }
}
