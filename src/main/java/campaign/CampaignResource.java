package campaign;

import io.quarkus.security.Authenticated;
import io.quarkus.security.identity.SecurityIdentity;
import jakarta.inject.Inject;
import player.Player;
import jakarta.transaction.Transactional;
import jakarta.ws.rs.*;
import jakarta.ws.rs.core.MediaType;
import jakarta.ws.rs.core.Response;
import org.jboss.resteasy.reactive.RestForm;
import org.jboss.resteasy.reactive.multipart.FileUpload;
import security.SecurityIdentityService;

import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Paths;
import java.util.List;
import java.util.Map;

import org.eclipse.microprofile.config.inject.ConfigProperty;
import campaign.map.CampaignMapService;

@Path("/api/campaign")
@Produces(MediaType.APPLICATION_JSON)
@Authenticated
public class CampaignResource {

    @ConfigProperty(name = "dicekeeper.upload-dir")
    String uploadDir;

    @Inject
    SecurityIdentityService securityIdentityService;

    @Inject
    SecurityIdentity securityIdentity;

    @Inject
    CampaignDeletionService campaignDeletionService;

    @Inject
    CampaignService campaignService;

    @Inject
    SseBroadcaster broadcaster;

    @Inject
    CampaignMapService campaignMapService;

    @GET
    public List<Campaign> list() {
        return Campaign.listAll();
    }

    @GET
    @Path("public/all")
    public List<Campaign> listPublic() {
        return Campaign.find("isPublic", true).list();
    }

    @GET
    @Path("{id}")
    public Response get(@PathParam("id") Long id, @QueryParam("playerId") Long ignoredPlayerId) {
        Campaign campaign = Campaign.findById(id);
        if (campaign == null) {
            return Response.status(Response.Status.NOT_FOUND)
                    .entity("Campaign with id " + id + " not found")
                    .build();
        }

        Long currentPlayerId = securityIdentityService.getCurrentPlayerId(securityIdentity);
        CampaignPlayer cp = CampaignPlayer.find("campaignId = ?1 and playerId = ?2", id, currentPlayerId).firstResult();
        if (cp == null && !Boolean.TRUE.equals(campaign.isPublic)) {
            return Response.status(Response.Status.FORBIDDEN)
                    .entity("You are not allowed to view this campaign")
                    .build();
        }

        boolean isDM = cp != null && "DM".equals(cp.role);
        CampaignDTO dto = new CampaignDTO(campaign, isDM);
        return Response.ok(dto).build();
    }

    @GET
    @Path("{id}/story")
    public Response getStory(@PathParam("id") Long id, @QueryParam("playerId") Long ignoredPlayerId) {
        Campaign campaign = Campaign.findById(id);
        if (campaign == null) {
            return Response.status(Response.Status.NOT_FOUND)
                    .entity("Campaign with id " + id + " not found")
                    .build();
        }

        Long currentPlayerId = securityIdentityService.getCurrentPlayerId(securityIdentity);
        CampaignPlayer cp = CampaignPlayer.find("campaignId = ?1 and playerId = ?2", id, currentPlayerId).firstResult();
        if (cp == null || !"DM".equals(cp.role)) {
            return Response.status(Response.Status.FORBIDDEN)
                    .entity("Only the DM can view the story")
                    .build();
        }

        return Response.ok(campaign.story).build();
    }

    @PATCH
    @Path("{id}/story")
    @Consumes(MediaType.APPLICATION_JSON)
    @Transactional
    public Response updateStory(@PathParam("id") Long id,
                                @QueryParam("playerId") Long ignoredPlayerId,
                                StoryUpdateDTO storyUpdate) {
        Campaign campaign = Campaign.findById(id);
        if (campaign == null) {
            return Response.status(Response.Status.NOT_FOUND)
                    .entity("Campaign with id " + id + " not found")
                    .build();
        }

        Long currentPlayerId = securityIdentityService.getCurrentPlayerId(securityIdentity);
        CampaignPlayer cp = CampaignPlayer.find("campaignId = ?1 and playerId = ?2", id, currentPlayerId).firstResult();
        if (cp == null || !"DM".equals(cp.role)) {
            return Response.status(Response.Status.FORBIDDEN)
                    .entity("Only the DM can update the story")
                    .build();
        }

        String storyError = CampaignValidation.validateStory(storyUpdate == null ? null : storyUpdate.story);
        if (storyError != null) {
            return Response.status(Response.Status.BAD_REQUEST).entity(storyError).build();
        }

        campaign.story = storyUpdate == null ? null : storyUpdate.story;
        return Response.ok(campaign).build();
    }

    @POST
    @Consumes(MediaType.APPLICATION_JSON)
    @Transactional
    public Response create(Campaign campaign) {
        Long currentPlayerId = securityIdentityService.getCurrentPlayerId(securityIdentity);
        try {
            Campaign created = campaignService.create(campaign, currentPlayerId);
            return Response.status(Response.Status.CREATED).entity(created).build();
        } catch (CampaignService.CampaignValidationException e) {
            return Response.status(Response.Status.BAD_REQUEST).entity(e.getMessage()).build();
        }
    }

    @PATCH
    @Path("{id}")
    @Consumes(MediaType.APPLICATION_JSON)
    @Transactional
    public Response update(@PathParam("id") Long id, Campaign updated) {
        Long currentPlayerId = securityIdentityService.getCurrentPlayerId(securityIdentity);
        try {
            Campaign existing = campaignService.update(id, currentPlayerId, updated);
            return Response.ok(new CampaignDTO(existing, true)).build();
        } catch (CampaignActionException e) {
            return Response.status(e.status()).entity(e.getMessage()).build();
        }
    }

    @DELETE
    @Path("{id}")
    @Transactional
    public Response delete(@PathParam("id") Long id) {
        Campaign existing = Campaign.findById(id);
        if (existing == null) {
            return Response.status(Response.Status.NOT_FOUND)
                    .entity("Campaign with id " + id + " not found")
                    .build();
        }

        Long currentPlayerId = securityIdentityService.getCurrentPlayerId(securityIdentity);
        if (existing.playerId == null || !existing.playerId.equals(currentPlayerId)) {
            return Response.status(Response.Status.FORBIDDEN)
                    .entity("Only the DM can delete this campaign")
                    .build();
        }

        campaignDeletionService.deleteCampaign(existing);
        return Response.noContent().build();
    }

    @POST
    @Path("{id}/upload-map")
    @Consumes(MediaType.MULTIPART_FORM_DATA)
    @Transactional
    public Response uploadMap(@PathParam("id") Long id,
                              @RestForm("file") FileUpload fileUpload) {
        Campaign campaign = Campaign.findById(id);
        if (campaign == null) {
            return Response.status(Response.Status.NOT_FOUND)
                    .entity("Campaign with id " + id + " not found")
                    .build();
        }

        Long currentPlayerId = securityIdentityService.getCurrentPlayerId(securityIdentity);
        if (campaign.playerId == null || !campaign.playerId.equals(currentPlayerId)) {
            return Response.status(Response.Status.FORBIDDEN)
                    .entity("Only the DM can upload maps")
                    .build();
        }

        if (fileUpload == null || fileUpload.fileName() == null || fileUpload.fileName().isBlank()) {
            return Response.status(Response.Status.BAD_REQUEST)
                    .entity("No file uploaded")
                    .build();
        }

        String originalFileName = fileUpload.fileName();
        if (!isValidImageType(originalFileName)) {
            return Response.status(Response.Status.BAD_REQUEST)
                    .entity("Only JPG, PNG or SVG images are allowed")
                    .build();
        }

        String extension = originalFileName.substring(originalFileName.lastIndexOf('.'));
        try {
            Campaign updated = campaignMapService.addMapFile(id, currentPlayerId,
                    fileUpload.uploadedFile(), extension, true);
            return Response.ok(new CampaignDTO(updated, true)).build();
        } catch (CampaignActionException e) {
            return Response.status(e.status()).entity(e.getMessage()).build();
        } catch (java.io.UncheckedIOException e) {
            String msg = "Failed to upload map: " + e.getCause().getMessage();
            return Response.status(Response.Status.INTERNAL_SERVER_ERROR).entity(msg).build();
        }
    }

    @PATCH
    @Path("{id}/selected-map")
    @Consumes(MediaType.APPLICATION_JSON)
    @Transactional
    public Response selectMap(@PathParam("id") Long id, Map<String, Object> body) {
        Campaign campaign = Campaign.findById(id);
        if (campaign == null) {
            return Response.status(Response.Status.NOT_FOUND).entity("Campaign not found").build();
        }
        Long currentPlayerId = securityIdentityService.getCurrentPlayerId(securityIdentity);
        if (campaign.playerId == null || !campaign.playerId.equals(currentPlayerId)) {
            return Response.status(Response.Status.FORBIDDEN).entity("Only the DM can select maps").build();
        }

        Integer index = toInt(body != null ? body.get("selectedMapIndex") : null);
        List<String> mapPaths = CampaignMapService.getMapPaths(campaign);
        if (index == null || index < 0 || index >= mapPaths.size()) {
            return Response.status(Response.Status.BAD_REQUEST).entity("Invalid map index").build();
        }

        campaign.selectedMapIndex = index;
        campaign.mapImagePath = mapPaths.get(index);
        CampaignMapService.saveMapPaths(campaign, mapPaths);

        CampaignDTO dto = new CampaignDTO(campaign, true);
        broadcaster.broadcast(id, "campaign_updated", new CampaignDTO(campaign, false));
        return Response.ok(dto).build();
    }

    @DELETE
    @Path("{id}/maps/{mapIndex}")
    @Transactional
    public Response deleteMap(@PathParam("id") Long id, @PathParam("mapIndex") int mapIndex) {
        Campaign campaign = Campaign.findById(id);
        if (campaign == null) {
            return Response.status(Response.Status.NOT_FOUND).entity("Campaign not found").build();
        }
        Long currentPlayerId = securityIdentityService.getCurrentPlayerId(securityIdentity);
        if (campaign.playerId == null || !campaign.playerId.equals(currentPlayerId)) {
            return Response.status(Response.Status.FORBIDDEN).entity("Only the DM can delete maps").build();
        }

        List<String> mapPaths = CampaignMapService.getMapPaths(campaign);
        if (mapIndex < 0 || mapIndex >= mapPaths.size()) {
            return Response.status(Response.Status.NOT_FOUND).entity("Map not found").build();
        }

        String removedPath = mapPaths.remove(mapIndex);
        deleteUploadedFile(removedPath);

        int selected = campaign.selectedMapIndex != null ? campaign.selectedMapIndex : 0;
        if (mapPaths.isEmpty()) {
            campaign.selectedMapIndex = 0;
            campaign.mapImagePath = null;
        } else {
            if (mapIndex < selected) selected--;
            if (mapIndex == selected) selected = Math.min(selected, mapPaths.size() - 1);
            campaign.selectedMapIndex = Math.max(0, selected);
            campaign.mapImagePath = mapPaths.get(campaign.selectedMapIndex);
        }
        CampaignMapService.saveMapPaths(campaign, mapPaths);

        CampaignDTO dto = new CampaignDTO(campaign, true);
        broadcaster.broadcast(id, "campaign_updated", new CampaignDTO(campaign, false));
        return Response.ok(dto).build();
    }

    @GET
    @Path("/player/{playerId}")
    public Response getCampaignsByPlayer(@PathParam("playerId") Long playerId) {
        Response authorizationError = securityIdentityService.requireCurrentPlayer(securityIdentity, playerId);
        if (authorizationError != null) {
            return authorizationError;
        }

        List<Campaign> campaigns = Campaign.list("playerId", playerId);
        return Response.ok(campaigns).build();
    }

    private void deleteUploadedFile(String filePath) {
        if (filePath == null || filePath.isBlank()) return;
        try {
            // filePath is like "/uploads/maps/campaign-1-uuid.png"
            // strip leading "/uploads/" to get relative path within uploadDir
            String relative = filePath.replaceFirst("^/uploads/", "");
            java.nio.file.Path file = Paths.get(uploadDir).toAbsolutePath().resolve(relative).normalize();
            if (Files.exists(file) && !Files.isDirectory(file)) {
                Files.delete(file);
            }
        } catch (IOException e) {
            // Log but don't fail the request
            System.err.println("Failed to delete old file " + filePath + ": " + e.getMessage());
        }
    }

    private boolean isValidImageType(String filename) {
        if (filename == null) return false;
        String lower = filename.toLowerCase();
        return lower.endsWith(".jpg") || lower.endsWith(".jpeg") ||
                lower.endsWith(".png") || lower.endsWith(".svg");
    }

    private Integer toInt(Object obj) {
        if (obj == null) return null;
        if (obj instanceof Number) return ((Number) obj).intValue();
        try { return Integer.parseInt(obj.toString()); } catch (Exception e) { return null; }
    }
}
