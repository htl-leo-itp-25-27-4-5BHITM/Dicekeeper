package campaign;

import io.quarkus.security.Authenticated;
import io.quarkus.security.identity.SecurityIdentity;
import jakarta.inject.Inject;
import player.Player;
import jakarta.transaction.Transactional;
import jakarta.ws.rs.*;
import jakarta.ws.rs.core.MediaType;
import jakarta.ws.rs.core.Response;
import security.SecurityIdentityService;

import java.util.List;

@Path("/api/campaign-player")
@Produces(MediaType.APPLICATION_JSON)
@Authenticated
public class CampaignPlayerResource {

    @Inject
    SecurityIdentityService securityIdentityService;

    @Inject
    SecurityIdentity securityIdentity;

    @Inject
    SseBroadcaster broadcaster;

    @Inject
    CampaignService campaignService;

    @Inject
    CharacterReviewService characterReviewService;

    @GET
    @Path("{campaignId}")
    public Response getCampaignPlayers(@PathParam("campaignId") Long campaignId) {
        Campaign campaign = Campaign.findById(campaignId);
        if (campaign == null) {
            return Response.status(Response.Status.NOT_FOUND)
                    .entity("Campaign not found")
                    .build();
        }

        Long requesterId = securityIdentityService.getCurrentPlayerId(securityIdentity);
        CampaignPlayer requesterMembership = findMembership(campaignId, requesterId);
        if (requesterMembership == null && !Boolean.TRUE.equals(campaign.isPublic)) {
            return Response.status(Response.Status.FORBIDDEN)
                    .entity("You are not a member of this campaign")
                    .build();
        }

        List<CampaignPlayer> members = CampaignPlayer.find("campaignId", campaignId).list();
        return Response.ok(members).build();
    }

    @GET
    @Path("{campaignId}/pending-characters")
    public Response getPendingCharacters(@PathParam("campaignId") Long campaignId) {
        Long requesterId = securityIdentityService.getCurrentPlayerId(securityIdentity);
        try {
            return Response.ok(characterReviewService.pending(campaignId, requesterId)).build();
        } catch (CampaignActionException e) {
            return Response.status(e.status()).entity(e.getMessage()).build();
        }
    }

    @GET
    @Path("{campaignId}/{playerId}/role")
    public Response getPlayerRole(@PathParam("campaignId") Long campaignId,
                                  @PathParam("playerId") Long playerId) {
        Long requesterId = securityIdentityService.getCurrentPlayerId(securityIdentity);
        if (!requesterId.equals(playerId) && !isDm(campaignId, requesterId)) {
            return Response.status(Response.Status.FORBIDDEN)
                    .entity("You can only view your own role")
                    .build();
        }

        CampaignPlayer cp = findMembership(campaignId, playerId);
        if (cp == null) {
            return Response.status(Response.Status.NOT_FOUND)
                    .entity("Player not in campaign")
                    .build();
        }
        return Response.ok(cp).build();
    }

    @GET
    @Path("player/{playerId}")
    public Response getPlayerCampaigns(@PathParam("playerId") Long playerId) {
        Response authorizationError = securityIdentityService.requireCurrentPlayer(securityIdentity, playerId);
        if (authorizationError != null) {
            return authorizationError;
        }

        Player player = Player.findById(playerId);
        if (player == null) {
            return Response.status(Response.Status.NOT_FOUND)
                    .entity("Player not found")
                    .build();
        }

        List<CampaignPlayer> campaigns = CampaignPlayer.find("playerId", playerId).list();
        return Response.ok(campaigns).build();
    }

    @POST
    @Path("{campaignId}/join")
    @Consumes(MediaType.APPLICATION_JSON)
    @Transactional
    public Response joinCampaign(@PathParam("campaignId") Long campaignId,
                                 String ignoredPlayerIdJson) {
        Long playerId = securityIdentityService.getCurrentPlayerId(securityIdentity);
        try {
            CampaignPlayer cp = campaignService.join(campaignId, playerId);
            // Return with needsCharacter flag to redirect user to character creation
            return Response.status(Response.Status.CREATED)
                    .entity(new JoinCampaignResponse(cp, true))
                    .build();
        } catch (CampaignActionException e) {
            return Response.status(e.status()).entity(e.getMessage()).build();
        }
    }

    /**
     * Assign a character to a player in a campaign and submit for DM approval.
     */
    @POST
    @Path("{campaignId}/{playerId}/submit-character")
    @Consumes(MediaType.APPLICATION_JSON)
    @Transactional
    public Response submitCharacter(@PathParam("campaignId") Long campaignId,
                                    @PathParam("playerId") Long playerId,
                                    CharacterSubmitDTO submitDTO) {
        Response authorizationError = securityIdentityService.requireCurrentPlayer(securityIdentity, playerId);
        if (authorizationError != null) {
            return authorizationError;
        }
        try {
            CampaignPlayer cp = characterReviewService.submit(campaignId, playerId,
                    submitDTO == null ? null : submitDTO.characterId);
            return Response.ok(cp).build();
        } catch (CampaignActionException e) {
            return Response.status(e.status()).entity(e.getMessage()).build();
        }
    }

    /**
     * DM approves a player's character.
     */
    @POST
    @Path("{campaignId}/approve-character/{campaignPlayerId}")
    @Transactional
    public Response approveCharacter(@PathParam("campaignId") Long campaignId,
                                     @PathParam("campaignPlayerId") Long campaignPlayerId,
                                     @QueryParam("dmPlayerId") Long ignoredDmPlayerId) {
        Long dmPlayerId = securityIdentityService.getCurrentPlayerId(securityIdentity);
        try {
            return Response.ok(characterReviewService.approve(campaignId, campaignPlayerId, dmPlayerId)).build();
        } catch (CampaignActionException e) {
            return Response.status(e.status()).entity(e.getMessage()).build();
        }
    }

    /**
     * DM rejects a player's character with notes.
     */
    @POST
    @Path("{campaignId}/reject-character/{campaignPlayerId}")
    @Consumes(MediaType.APPLICATION_JSON)
    @Transactional
    public Response rejectCharacter(@PathParam("campaignId") Long campaignId,
                                    @PathParam("campaignPlayerId") Long campaignPlayerId,
                                    @QueryParam("dmPlayerId") Long ignoredDmPlayerId,
                                    CharacterRejectDTO rejectDTO) {
        Long dmPlayerId = securityIdentityService.getCurrentPlayerId(securityIdentity);
        try {
            CampaignPlayer cp = characterReviewService.reject(campaignId, campaignPlayerId, dmPlayerId,
                    rejectDTO == null ? null : rejectDTO.notes);
            return Response.ok(cp).build();
        } catch (CampaignActionException e) {
            return Response.status(e.status()).entity(e.getMessage()).build();
        }
    }

    /**
     * Player resubmits character after making changes.
     */
    @POST
    @Path("{campaignId}/{playerId}/resubmit-character")
    @Transactional
    public Response resubmitCharacter(@PathParam("campaignId") Long campaignId,
                                      @PathParam("playerId") Long playerId) {
        Response authorizationError = securityIdentityService.requireCurrentPlayer(securityIdentity, playerId);
        if (authorizationError != null) {
            return authorizationError;
        }
        try {
            return Response.ok(characterReviewService.resubmit(campaignId, playerId)).build();
        } catch (CampaignActionException e) {
            return Response.status(e.status()).entity(e.getMessage()).build();
        }
    }

    @DELETE
    @Path("{campaignId}/leave/{playerId}")
    @Transactional
    public Response leaveCampaign(@PathParam("campaignId") Long campaignId,
                                  @PathParam("playerId") Long playerId) {
        CampaignPlayer targetMembership = findMembership(campaignId, playerId);
        if (targetMembership == null) {
            return Response.status(Response.Status.NOT_FOUND)
                    .entity("Player not in campaign")
                    .build();
        }

        Long requesterId = securityIdentityService.getCurrentPlayerId(securityIdentity);
        boolean selfLeave = requesterId.equals(playerId);

        if (selfLeave) {
            if ("DM".equals(targetMembership.role)) {
                return Response.status(Response.Status.FORBIDDEN)
                        .entity("DM cannot leave campaign")
                        .build();
            }

            targetMembership.delete();
            broadcastRosterUpdate(campaignId, "left", playerId);
            return Response.noContent().build();
        }

        if (!isDm(campaignId, requesterId)) {
            return Response.status(Response.Status.FORBIDDEN)
                    .entity("Only the DM can remove other players")
                    .build();
        }

        if ("DM".equals(targetMembership.role)) {
            return Response.status(Response.Status.FORBIDDEN)
                    .entity("The DM cannot be removed")
                    .build();
        }

        targetMembership.delete();
        broadcastRosterUpdate(campaignId, "removed", playerId);
        return Response.noContent().build();
    }

    private void broadcastRosterUpdate(Long campaignId, String action, Long playerId) {
        broadcaster.broadcast(campaignId, "roster_updated", java.util.Map.of(
                "action", action,
                "playerId", playerId
        ));
    }

    private CampaignPlayer findMembership(Long campaignId, Long playerId) {
        return CampaignPlayer.find("campaignId = ?1 and playerId = ?2", campaignId, playerId).firstResult();
    }

    private boolean isDm(Long campaignId, Long playerId) {
        CampaignPlayer cp = findMembership(campaignId, playerId);
        return cp != null && "DM".equals(cp.role);
    }

    // Response class for join campaign
    public static class JoinCampaignResponse {
        public CampaignPlayer campaignPlayer;
        public boolean needsCharacter;

        public JoinCampaignResponse(CampaignPlayer cp, boolean needsCharacter) {
            this.campaignPlayer = cp;
            this.needsCharacter = needsCharacter;
        }
    }
}
