package campaign.map;

import campaign.Campaign;
import campaign.CampaignActionException;
import campaign.CampaignDTO;
import campaign.SseBroadcaster;
import jakarta.enterprise.context.ApplicationScoped;
import jakarta.inject.Inject;
import jakarta.transaction.Transactional;
import org.eclipse.microprofile.config.inject.ConfigProperty;
import tool.UploadPermissionUtil;

import java.io.IOException;
import java.io.UncheckedIOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.nio.file.StandardCopyOption;
import java.util.ArrayList;
import java.util.List;
import java.util.Set;
import java.util.UUID;

/**
 * Stores campaign maps, for the REST upload and the MCP tools alike, so both apply the same rules:
 * only the DM adds maps, a campaign holds at most {@link #MAX_MAPS}, and everyone watching is told.
 */
@ApplicationScoped
public class CampaignMapService {

    public static final int MAX_MAPS = 5;
    public static final Set<String> EXTENSIONS = Set.of(".jpg", ".jpeg", ".png", ".svg");

    @ConfigProperty(name = "dicekeeper.upload-dir")
    String uploadDir;

    @Inject
    SseBroadcaster broadcaster;

    /** Throws unless the requester is the campaign's DM and the campaign has room for another map. */
    @Transactional
    public Campaign checkCanAddMap(Long campaignId, Long requesterId) {
        Campaign campaign = Campaign.findById(campaignId);
        if (campaign == null) {
            throw CampaignActionException.notFound("Campaign with id " + campaignId + " not found");
        }
        if (campaign.playerId == null || !campaign.playerId.equals(requesterId)) {
            throw CampaignActionException.forbidden("Only the DM can add maps to this campaign");
        }
        if (getMapPaths(campaign).size() >= MAX_MAPS) {
            throw CampaignActionException.conflict("A campaign can have at most " + MAX_MAPS
                    + " maps. Delete a map in Dicekeeper first.");
        }
        return campaign;
    }

    /** Adds the bytes as a new map. See {@link #addMapFile}. */
    @Transactional
    public Campaign addMap(Long campaignId, Long requesterId, byte[] content, String extension, boolean select) {
        if (content == null || content.length == 0) {
            throw CampaignActionException.invalid("The map is empty");
        }
        return store(campaignId, requesterId, extension, select, target -> Files.write(target, content));
    }

    /** Adds an uploaded file as a new map, moving it into the map folder. */
    @Transactional
    public Campaign addMapFile(Long campaignId, Long requesterId, Path file, String extension, boolean select) {
        return store(campaignId, requesterId, extension, select,
                target -> Files.move(file, target, StandardCopyOption.REPLACE_EXISTING));
    }

    private interface Writer {
        void write(Path target) throws IOException;
    }

    private Campaign store(Long campaignId, Long requesterId, String extension, boolean select, Writer writer) {
        String ext = extension == null ? "" : extension.toLowerCase();
        if (!EXTENSIONS.contains(ext)) {
            throw CampaignActionException.invalid("Only JPG, PNG or SVG images are allowed");
        }
        Campaign campaign = checkCanAddMap(campaignId, requesterId);
        String fileName = "campaign-" + campaignId + "-" + UUID.randomUUID() + ext;
        try {
            Path mapsDir = Paths.get(uploadDir, "maps").toAbsolutePath();
            Files.createDirectories(mapsDir);
            Path target = mapsDir.resolve(fileName).normalize();
            writer.write(target);
            UploadPermissionUtil.ensureSharedReadAccess(target);
        } catch (IOException e) {
            throw new UncheckedIOException("Failed to store map", e);
        }

        List<String> paths = getMapPaths(campaign);
        paths.add("/uploads/maps/" + fileName);
        if (select || paths.size() == 1) {
            campaign.selectedMapIndex = paths.size() - 1;
        }
        saveMapPaths(campaign, paths);
        broadcaster.broadcast(campaign.id, "campaign_updated", new CampaignDTO(campaign, false));
        return campaign;
    }

    /** The campaign's map paths in order, falling back to the single legacy map path. */
    public static List<String> getMapPaths(Campaign campaign) {
        List<String> paths = new ArrayList<>();
        if (campaign.mapImagePaths != null && !campaign.mapImagePaths.isBlank()) {
            for (String path : campaign.mapImagePaths.split("\\R")) {
                if (path != null && !path.isBlank() && !paths.contains(path.trim())) {
                    paths.add(path.trim());
                }
            }
        }
        if (paths.isEmpty() && campaign.mapImagePath != null && !campaign.mapImagePath.isBlank()) {
            paths.add(campaign.mapImagePath);
        }
        return paths;
    }

    /** Saves the map paths and keeps the selected index and the selected map path in range. */
    public static void saveMapPaths(Campaign campaign, List<String> paths) {
        campaign.mapImagePaths = String.join("\n", paths);
        if (paths.isEmpty()) {
            campaign.selectedMapIndex = 0;
            campaign.mapImagePath = null;
            return;
        }
        int selected = campaign.selectedMapIndex != null ? campaign.selectedMapIndex : 0;
        selected = Math.max(0, Math.min(selected, paths.size() - 1));
        campaign.selectedMapIndex = selected;
        campaign.mapImagePath = paths.get(selected);
    }
}
