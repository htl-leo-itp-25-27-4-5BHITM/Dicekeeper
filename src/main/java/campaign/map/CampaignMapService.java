package campaign.map;

import campaign.Campaign;
import campaign.CampaignActionException;
import campaign.CampaignDTO;
import campaign.GameState;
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

    private static final org.jboss.logging.Logger LOG = org.jboss.logging.Logger.getLogger(CampaignMapService.class);

    public static final int MAX_MAPS = 5;
    public static final Set<String> EXTENSIONS = Set.of(".jpg", ".jpeg", ".png", ".svg");

    @ConfigProperty(name = "dicekeeper.upload-dir")
    String uploadDir;

    @Inject
    SseBroadcaster broadcaster;

    @Inject
    GameState gameState;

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
        broadcastShownMarkers(campaign);
        return campaign;
    }

    /**
     * Removes map {@code mapIndex} (0-based) and its file. The shown map stays the same unless it was
     * the one removed; then the next map (or the previous, if it was the last) is shown.
     */
    @Transactional
    public Campaign removeMap(Long campaignId, Long requesterId, int mapIndex) {
        Campaign campaign = Campaign.findById(campaignId);
        if (campaign == null) {
            throw CampaignActionException.notFound("Campaign with id " + campaignId + " not found");
        }
        if (campaign.playerId == null || !campaign.playerId.equals(requesterId)) {
            throw CampaignActionException.forbidden("Only the DM can delete maps of this campaign");
        }
        List<String> paths = getMapPaths(campaign);
        if (mapIndex < 0 || mapIndex >= paths.size()) {
            throw CampaignActionException.notFound(paths.isEmpty()
                    ? "This campaign has no maps"
                    : "Map " + (mapIndex + 1) + " not found; the campaign has " + paths.size() + " map(s)");
        }
        String removed = paths.remove(mapIndex);
        GameState.CampaignGameState state = gameState.getOrCreate(campaignId);
        if (state.removeMarkersOf(removed)) {
            gameState.saveMarkers(campaignId, state);
        }
        int selected = campaign.selectedMapIndex != null ? campaign.selectedMapIndex : 0;
        if (mapIndex < selected) {
            selected--;
        }
        campaign.selectedMapIndex = Math.max(0, Math.min(selected, paths.size() - 1));
        saveMapPaths(campaign, paths);
        deleteFile(removed);
        broadcaster.broadcast(campaign.id, "campaign_updated", new CampaignDTO(campaign, false));
        broadcastShownMarkers(campaign);
        return campaign;
    }

    /** Shows map {@code mapIndex} (0-based) to everyone in the campaign. */
    @Transactional
    public Campaign selectMap(Long campaignId, Long requesterId, int mapIndex) {
        Campaign campaign = Campaign.findById(campaignId);
        if (campaign == null) {
            throw CampaignActionException.notFound("Campaign with id " + campaignId + " not found");
        }
        if (campaign.playerId == null || !campaign.playerId.equals(requesterId)) {
            throw CampaignActionException.forbidden("Only the DM can choose the shown map");
        }
        List<String> paths = getMapPaths(campaign);
        if (mapIndex < 0 || mapIndex >= paths.size()) {
            throw CampaignActionException.notFound("Map " + (mapIndex + 1) + " not found; the campaign has "
                    + paths.size() + " map(s)");
        }
        campaign.selectedMapIndex = mapIndex;
        saveMapPaths(campaign, paths);
        broadcaster.broadcast(campaign.id, "campaign_updated", new CampaignDTO(campaign, false));
        broadcastShownMarkers(campaign);
        return campaign;
    }

    /**
     * Markers belong to one map: after the shown map changes, send everyone the markers of the new one.
     * The website replaces its marker list on "marker_group" events that carry allMarkers.
     */
    private void broadcastShownMarkers(Campaign campaign) {
        GameState.CampaignGameState state = gameState.getOrCreate(campaign.id);
        broadcaster.broadcast(campaign.id, "marker_group", java.util.Map.of(
                "action", "map_changed",
                "removedIds", List.of(),
                "allMarkers", state.markerMapsOn(campaign.mapImagePath)));
    }

    private void deleteFile(String mapPath) {
        if (mapPath == null || !mapPath.startsWith("/uploads/")) {
            return;
        }
        try {
            Path root = Paths.get(uploadDir).toAbsolutePath().normalize();
            Path file = root.resolve(mapPath.substring("/uploads/".length())).normalize();
            if (file.startsWith(root) && Files.isRegularFile(file)) {
                Files.delete(file);
            }
        } catch (IOException e) {
            LOG.warnf("Failed to delete map file %s: %s", mapPath, e.getMessage());
        }
    }

    /** Throws unless the requester is the campaign's DM; returns the campaign. */
    @Transactional
    public Campaign requireDm(Long campaignId, Long requesterId) {
        Campaign campaign = Campaign.findById(campaignId);
        if (campaign == null) {
            throw CampaignActionException.notFound("Campaign with id " + campaignId + " not found");
        }
        if (campaign.playerId == null || !campaign.playerId.equals(requesterId)) {
            throw CampaignActionException.forbidden("Only the DM can manage the maps of this campaign");
        }
        return campaign;
    }

    /** The path of map {@code mapIndex} (0-based), or of the shown map if {@code mapIndex} is null. */
    public static String mapPath(Campaign campaign, Integer mapIndex) {
        List<String> paths = getMapPaths(campaign);
        if (paths.isEmpty()) {
            throw CampaignActionException.conflict("This campaign has no maps yet");
        }
        int index = mapIndex != null ? mapIndex
                : (campaign.selectedMapIndex != null ? campaign.selectedMapIndex : 0);
        if (index < 0 || index >= paths.size()) {
            throw CampaignActionException.notFound("Map " + (index + 1) + " not found; the campaign has "
                    + paths.size() + " map(s)");
        }
        return paths.get(index);
    }

    /** The points on one map. */
    @Transactional
    public List<GameState.MapMarker> markers(Long campaignId, Long requesterId, Integer mapIndex) {
        Campaign campaign = requireDm(campaignId, requesterId);
        return gameState.getOrCreate(campaignId).markersOn(mapPath(campaign, mapIndex));
    }

    /** Adds a point to one map; x and y are 0-1 from the left and top edge. */
    @Transactional
    public GameState.MapMarker addMarker(Long campaignId, Long requesterId, Integer mapIndex, String type,
                                         String label, double x, double y, String icon) {
        Campaign campaign = requireDm(campaignId, requesterId);
        String path = mapPath(campaign, mapIndex);
        if (!MARKER_TYPES.contains(type)) {
            throw CampaignActionException.invalid("Unknown point type '" + type + "'. Allowed: "
                    + String.join(", ", MARKER_TYPES));
        }
        if (!(x >= 0 && x <= 1 && y >= 0 && y <= 1)) {
            throw CampaignActionException.invalid("x and y must be between 0 and 1 (0 = left/top, 1 = right/bottom)");
        }
        String text = label == null ? "" : label.strip();
        if (text.length() > 80) {
            throw CampaignActionException.invalid("The label may have at most 80 characters");
        }
        String symbol = icon == null || icon.isBlank() ? DEFAULT_ICONS.get(type) : icon.strip();
        if (symbol.length() > 8) {
            throw CampaignActionException.invalid("icon must be a single emoji");
        }
        GameState.CampaignGameState state = gameState.getOrCreate(campaignId);
        state.pushUndo();
        GameState.MapMarker marker = new GameState.MapMarker(state.nextMarkerId(), type, text, x, y, null, null, symbol);
        marker.mapPath = path;
        state.mapMarkers.put(marker.id, marker);
        gameState.saveMarkers(campaignId, state);
        if (path.equals(campaign.mapImagePath)) {
            broadcaster.broadcast(campaignId, "marker_add", marker.toMap());
        }
        return marker;
    }

    /** Removes a point from whichever map it is on. */
    @Transactional
    public GameState.MapMarker removeMarker(Long campaignId, Long requesterId, String markerId) {
        Campaign campaign = requireDm(campaignId, requesterId);
        GameState.CampaignGameState state = gameState.getOrCreate(campaignId);
        GameState.MapMarker marker = markerId == null ? null : state.mapMarkers.get(markerId);
        if (marker == null) {
            throw CampaignActionException.notFound("Point " + markerId + " not found; use list_map_points");
        }
        state.pushUndo();
        state.mapMarkers.remove(markerId);
        gameState.saveMarkers(campaignId, state);
        if (marker.mapPath != null && marker.mapPath.equals(campaign.mapImagePath)) {
            broadcaster.broadcast(campaignId, "marker_remove", java.util.Map.of("id", markerId));
        }
        return marker;
    }

    /** Point types the AI may place; the website also shows player and group markers. */
    public static final List<String> MARKER_TYPES = List.of("structure", "quest", "checkpoint");
    private static final java.util.Map<String, String> DEFAULT_ICONS = java.util.Map.of(
            "structure", "🏠", "quest", "❗", "checkpoint", "🚩");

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
