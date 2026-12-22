package mcp;

import campaign.Campaign;
import campaign.CampaignActionException;
import campaign.GameState;
import campaign.map.CampaignMapService;
import campaign.map.MapImageDownloader;
import campaign.map.MapSpec;
import campaign.map.MapSvgRenderer;
import com.fasterxml.jackson.annotation.JsonInclude;
import com.fasterxml.jackson.annotation.JsonProperty;
import io.quarkiverse.mcp.server.MetaField;
import io.quarkiverse.mcp.server.Tool;
import io.quarkiverse.mcp.server.ToolArg;
import io.quarkiverse.mcp.server.ToolCallException;
import io.quarkus.security.identity.SecurityIdentity;
import jakarta.annotation.security.RolesAllowed;
import jakarta.inject.Inject;
import org.jboss.logging.Logger;
import security.SecurityIdentityService;

import java.nio.charset.StandardCharsets;
import java.util.List;

/**
 * MCP tools that add maps to a campaign. With {@code create_map} the AI describes a battle map on a
 * grid and Dicekeeper draws it itself as an SVG, so no foreign markup reaches the server. AI clients
 * that generate images themselves (ChatGPT) also get {@code add_map_image}; see {@link McpImageToolFilter}.
 * Only the campaign's Dungeon Master can add maps; a campaign holds at most
 * {@link CampaignMapService#MAX_MAPS} maps.
 */
@RolesAllowed(McpScopes.CAMPAIGNS)
public class MapMcpTools {

    private static final Logger LOG = Logger.getLogger(MapMcpTools.class);

    @Inject
    CampaignMapService mapService;

    @Inject
    SecurityIdentityService securityIdentityService;

    @Inject
    SecurityIdentity identity;

    @Inject
    McpLinks links;

    @Inject
    MapImageDownloader downloader;

    @Tool(name = "create_map",
            title = "Karte zeichnen",
            description = """
                    Draws a top-down battle map for a campaign the signed-in user is the Dungeon Master of,
                    and adds it to the campaign's maps (at most 5 per campaign). The map is a grid of 5-foot
                    cells; x grows to the right and y downwards, starting at 0. Describe it with:
                    - baseTerrain: the ground everywhere else (e.g. rock for a dungeon, grass outdoors);
                    - areas: rectangles of terrain such as rooms, corridors, rivers or forests, drawn in order
                      (later areas cover earlier ones). Set walls=true for rooms with walls around them;
                    - features: objects placed on a cell (doors on a wall cell, monsters, traps, ...);
                      x/y may be fractional to place them between cells;
                    - labels: free text on the map.
                    If you also have the tool add_map_image and the user has not said which kind of map they
                    want, first ask whether they want this schematic battle map or a painted fantasy image.
                    Plan the layout so rooms connect
                    (corridors and doors) and nothing lies outside the map. The new map is shown on the campaign
                    page right away unless select=false.""",
            annotations = @Tool.Annotations(title = "Karte zeichnen",
                    readOnlyHint = false, destructiveHint = false, idempotentHint = false, openWorldHint = false),
            structuredContent = true)
    public McpMapResult createMap(
            @ToolArg(description = "Campaign id, e.g. from list_my_campaigns.") long campaignId,
            @ToolArg(description = "Map title shown in a banner on the map, e.g. 'Krypta unter Eisenfels' (max. 60 characters).") String title,
            @ToolArg(description = "Width in cells (" + MapSvgRenderer.MIN_SIZE + "-" + MapSvgRenderer.MAX_SIZE + "). One cell is 5 feet.") int width,
            @ToolArg(description = "Height in cells (" + MapSvgRenderer.MIN_SIZE + "-" + MapSvgRenderer.MAX_SIZE + ").") int height,
            @ToolArg(description = "Ground terrain outside all areas. One of: " + TERRAIN_LIST + ".") String baseTerrain,
            @ToolArg(description = "Areas such as rooms and corridors. terrain is one of: " + TERRAIN_LIST
                    + ". label is optional text in the middle of the area; walls draws walls around it.",
                    required = false) List<MapSpec.Area> areas,
            @ToolArg(description = "Objects on the map. type is one of: " + FEATURE_LIST
                    + ". label is optional (e.g. the monster's name).", required = false) List<MapSpec.Feature> features,
            @ToolArg(description = "Free text labels, e.g. names of regions.", required = false) List<MapSpec.Label> labels,
            @ToolArg(description = "Whether to draw the 5-foot grid. Defaults to true.", required = false) Boolean showGrid,
            @ToolArg(description = "Whether the new map becomes the campaign's selected map. Defaults to true.", required = false) Boolean select) {

        MapSpec spec = new MapSpec(title, width, height, baseTerrain, !Boolean.FALSE.equals(showGrid),
                areas == null ? List.of() : areas,
                features == null ? List.of() : features,
                labels == null ? List.of() : labels);
        Long playerId = securityIdentityService.getCurrentPlayerId(identity);
        try {
            mapService.checkCanAddMap(campaignId, playerId);
            MapSvgRenderer.validate(spec);
            String svg = MapSvgRenderer.render(spec);
            Campaign campaign = mapService.addMap(campaignId, playerId, svg.getBytes(StandardCharsets.UTF_8),
                    ".svg", !Boolean.FALSE.equals(select));
            LOG.infof("MCP create_map: player %d added a drawn map to campaign %d via client '%s'",
                    playerId, campaignId, McpClientInfo.clientId(identity));
            return McpMapResult.of(campaign, links);
        } catch (CampaignActionException e) {
            throw new ToolCallException(e.getMessage());
        }
    }

    public static final String ADD_MAP_IMAGE = "add_map_image";

    @Tool(name = ADD_MAP_IMAGE,
            title = "Kartenbild hinzufügen",
            description = """
                    Adds a map image that YOU generated in this conversation (e.g. a painted fantasy map) to a
                    campaign the signed-in user is the Dungeon Master of (at most 5 maps per campaign).
                    Generate the image first with your own image generation, top-down and without text
                    overlays unless asked, then pass that generated file as image. Only PNG or JPEG up to
                    20 MB. If the user has not said which kind of map they want, first ask whether they want
                    a painted fantasy image or a schematic battle map (create_map).""",
            annotations = @Tool.Annotations(title = "Kartenbild hinzufügen",
                    readOnlyHint = false, destructiveHint = false, idempotentHint = false, openWorldHint = true),
            structuredContent = true)
    @MetaField(prefix = "openai/", name = "fileParams", type = MetaField.Type.JSON, value = "[\"image\"]")
    public McpMapResult addMapImage(
            @ToolArg(description = "Campaign id, e.g. from list_my_campaigns.") long campaignId,
            @ToolArg(description = "The generated image file.") McpFileRef image,
            @ToolArg(description = "Whether the new map becomes the campaign's selected map. Defaults to true.", required = false) Boolean select) {

        if (image == null || image.download_url() == null || image.download_url().isBlank()) {
            throw new ToolCallException("Pass the generated image file as image.");
        }
        Long playerId = securityIdentityService.getCurrentPlayerId(identity);
        try {
            // Check rights and the 5-map limit before downloading anything.
            mapService.checkCanAddMap(campaignId, playerId);
            MapImageDownloader.DownloadedImage downloaded = downloader.download(image.download_url());
            Campaign campaign = mapService.addMap(campaignId, playerId, downloaded.bytes(),
                    downloaded.extension(), !Boolean.FALSE.equals(select));
            LOG.infof("MCP add_map_image: player %d added an image map to campaign %d via client '%s'",
                    playerId, campaignId, McpClientInfo.clientId(identity));
            return McpMapResult.of(campaign, links);
        } catch (CampaignActionException e) {
            throw new ToolCallException(e.getMessage());
        }
    }

    @Tool(name = "list_maps",
            title = "Karten anzeigen",
            description = """
                    Lists the maps of a campaign the signed-in user is the Dungeon Master of, numbered from 1
                    as on the website ("Karte 1", "Karte 2", ...), with the number of points on each and which
                    one is shown to the players. Use the numbers for the other map tools.""",
            annotations = @Tool.Annotations(title = "Karten anzeigen",
                    readOnlyHint = true, destructiveHint = false, idempotentHint = true, openWorldHint = false),
            structuredContent = true)
    public McpMapList listMaps(@ToolArg(description = "Campaign id, e.g. from list_my_campaigns.") long campaignId) {
        Long playerId = securityIdentityService.getCurrentPlayerId(identity);
        try {
            Campaign campaign = mapService.requireDm(campaignId, playerId);
            return McpMapList.of(campaign, mapService, playerId, links);
        } catch (CampaignActionException e) {
            throw new ToolCallException(e.getMessage());
        }
    }

    @Tool(name = "select_map",
            title = "Karte anzeigen lassen",
            description = "Shows another map of the campaign to everyone at the table (the DM's choice on the website). "
                    + "Each map keeps its own points.",
            annotations = @Tool.Annotations(title = "Karte anzeigen lassen",
                    readOnlyHint = false, destructiveHint = false, idempotentHint = true, openWorldHint = false),
            structuredContent = true)
    public McpMapList selectMap(
            @ToolArg(description = "Campaign id.") long campaignId,
            @ToolArg(description = "Map number from list_maps (1 = first map).") int mapNumber) {
        Long playerId = securityIdentityService.getCurrentPlayerId(identity);
        try {
            Campaign campaign = mapService.selectMap(campaignId, playerId, mapNumber - 1);
            LOG.infof("MCP select_map: player %d showed map %d of campaign %d via client '%s'",
                    playerId, mapNumber, campaignId, McpClientInfo.clientId(identity));
            return McpMapList.of(campaign, mapService, playerId, links);
        } catch (CampaignActionException e) {
            throw new ToolCallException(e.getMessage());
        }
    }

    @Tool(name = "delete_map",
            title = "Karte entfernen",
            description = """
                    Deletes one map of a campaign the signed-in user is the Dungeon Master of, together with
                    all points on it. This cannot be undone. Call list_maps first, tell the user which map
                    (number and what it shows) will be deleted, and get their explicit OK. The numbers of the
                    following maps shift down by one afterwards.""",
            annotations = @Tool.Annotations(title = "Karte entfernen",
                    readOnlyHint = false, destructiveHint = true, idempotentHint = false, openWorldHint = false),
            structuredContent = true)
    public McpMapList deleteMap(
            @ToolArg(description = "Campaign id.") long campaignId,
            @ToolArg(description = "Map number from list_maps (1 = first map).") int mapNumber) {
        Long playerId = securityIdentityService.getCurrentPlayerId(identity);
        try {
            Campaign campaign = mapService.removeMap(campaignId, playerId, mapNumber - 1);
            LOG.infof("MCP delete_map: player %d deleted map %d of campaign %d via client '%s'",
                    playerId, mapNumber, campaignId, McpClientInfo.clientId(identity));
            return McpMapList.of(campaign, mapService, playerId, links);
        } catch (CampaignActionException e) {
            throw new ToolCallException(e.getMessage());
        }
    }

    @Tool(name = "list_map_points",
            title = "Kartenpunkte anzeigen",
            description = "Lists the points on one map of a campaign (each map has its own points), with their id, "
                    + "type, label and position (x, y from 0 to 1, measured from the left and top edge).",
            annotations = @Tool.Annotations(title = "Kartenpunkte anzeigen",
                    readOnlyHint = true, destructiveHint = false, idempotentHint = true, openWorldHint = false),
            structuredContent = true)
    public McpPointList listMapPoints(
            @ToolArg(description = "Campaign id.") long campaignId,
            @ToolArg(description = "Map number from list_maps. Leave out for the map currently shown.", required = false) Integer mapNumber) {
        Long playerId = securityIdentityService.getCurrentPlayerId(identity);
        try {
            List<McpPoint> points = mapService.markers(campaignId, playerId, mapNumber == null ? null : mapNumber - 1)
                    .stream().map(McpPoint::of).toList();
            return new McpPointList(points);
        } catch (CampaignActionException e) {
            throw new ToolCallException(e.getMessage());
        }
    }

    @Tool(name = "add_map_point",
            title = "Kartenpunkt setzen",
            description = """
                    Places a point on one map of a campaign the signed-in user is the Dungeon Master of, e.g. a
                    village, a dungeon entrance, a quest giver or the next goal. Each map has its own points;
                    pass mapNumber from list_maps (leave it out for the map currently shown). Position: x and y
                    from 0 to 1, measured from the left and top edge of the map image (0.5/0.5 = centre). For a
                    map drawn with create_map, a cell (cx, cy) of a W x H grid is at x = (cx + 0.5) / W,
                    y = (cy + 0.5) / H. Types: structure (place, building), quest (quest or NPC), checkpoint
                    (goal, waypoint). Players see the points on the shown map.""",
            annotations = @Tool.Annotations(title = "Kartenpunkt setzen",
                    readOnlyHint = false, destructiveHint = false, idempotentHint = false, openWorldHint = false),
            structuredContent = true)
    public McpPoint addMapPoint(
            @ToolArg(description = "Campaign id.") long campaignId,
            @ToolArg(description = "Short label shown at the point (max. 80 characters).") String label,
            @ToolArg(description = "Horizontal position, 0 (left) to 1 (right).") double x,
            @ToolArg(description = "Vertical position, 0 (top) to 1 (bottom).") double y,
            @ToolArg(description = "One of: structure, quest, checkpoint. Defaults to structure.", required = false) String type,
            @ToolArg(description = "Map number from list_maps. Leave out for the map currently shown.", required = false) Integer mapNumber,
            @ToolArg(description = "Optional single emoji instead of the type's default icon.", required = false) String icon) {
        Long playerId = securityIdentityService.getCurrentPlayerId(identity);
        try {
            GameState.MapMarker marker = mapService.addMarker(campaignId, playerId,
                    mapNumber == null ? null : mapNumber - 1, type == null || type.isBlank() ? "structure" : type.strip(),
                    label, x, y, icon);
            LOG.infof("MCP add_map_point: player %d added point %s to campaign %d via client '%s'",
                    playerId, marker.id, campaignId, McpClientInfo.clientId(identity));
            return McpPoint.of(marker);
        } catch (CampaignActionException e) {
            throw new ToolCallException(e.getMessage());
        }
    }

    @Tool(name = "remove_map_point",
            title = "Kartenpunkt entfernen",
            description = "Removes a point from a campaign map. Get the id from list_map_points and confirm with the user first.",
            annotations = @Tool.Annotations(title = "Kartenpunkt entfernen",
                    readOnlyHint = false, destructiveHint = true, idempotentHint = true, openWorldHint = false),
            structuredContent = true)
    public McpPoint removeMapPoint(
            @ToolArg(description = "Campaign id.") long campaignId,
            @ToolArg(description = "Point id from list_map_points, e.g. m12.") String pointId) {
        Long playerId = securityIdentityService.getCurrentPlayerId(identity);
        try {
            GameState.MapMarker removed = mapService.removeMarker(campaignId, playerId, pointId);
            LOG.infof("MCP remove_map_point: player %d removed point %s from campaign %d via client '%s'",
                    playerId, pointId, campaignId, McpClientInfo.clientId(identity));
            return McpPoint.of(removed);
        } catch (CampaignActionException e) {
            throw new ToolCallException(e.getMessage());
        }
    }

    /** One map of a campaign. */
    public record McpMap(int number, String name, String url, boolean shown, int pointCount) {
    }

    @JsonInclude(JsonInclude.Include.NON_NULL)
    public record McpMapList(long campaignId, String campaignName, List<McpMap> maps, int maxMaps, String link) {
        static McpMapList of(Campaign campaign, CampaignMapService mapService, Long playerId, McpLinks links) {
            List<String> paths = CampaignMapService.getMapPaths(campaign);
            int shown = campaign.selectedMapIndex == null ? 0 : campaign.selectedMapIndex;
            List<McpMap> maps = new java.util.ArrayList<>();
            for (int i = 0; i < paths.size(); i++) {
                int points = mapService.markers(campaign.id, playerId, i).size();
                maps.add(new McpMap(i + 1, "Karte " + (i + 1), links.absolute(paths.get(i)), i == shown, points));
            }
            return new McpMapList(campaign.id, campaign.name, maps, CampaignMapService.MAX_MAPS, links.campaign(campaign.id));
        }
    }

    /** A point on a map; x and y are 0-1 from the left and top edge. */
    @JsonInclude(JsonInclude.Include.NON_NULL)
    public record McpPoint(String id, String type, String label, double x, double y, String icon) {
        static McpPoint of(GameState.MapMarker m) {
            return new McpPoint(m.id, m.type, m.label == null || m.label.isEmpty() ? null : m.label, m.x, m.y, m.icon);
        }
    }

    public record McpPointList(List<McpPoint> points) {
    }

    /** A file the AI client hands over (ChatGPT's file parameter format). */
    public record McpFileRef(@JsonProperty(required = true) String download_url,
                             @JsonProperty(required = true) String file_id,
                             String mime_type, String file_name) {
    }

    // Annotation values must be constants; MapMcpToolsTest checks that these match the renderer.
    static final String TERRAIN_LIST = "stone, rock, dirt, grass, forest, sand, water, deep_water, wood, road, "
            + "snow, swamp, mountain, lava, carpet";
    static final String FEATURE_LIST = "door, secret_door, stairs_up, stairs_down, pillar, statue, altar, chest, "
            + "table, bed, barrel, trap, torch, campfire, well, tree, bush, rock, tent, house, tower, bridge, "
            + "portal, monster, start";

    /** The campaign's maps after a change. */
    @JsonInclude(JsonInclude.Include.NON_NULL)
    public record McpMapResult(long campaignId, String campaignName, int mapCount, int maxMaps,
                               int selectedMapNumber, String newMapUrl, String link) {
        static McpMapResult of(Campaign campaign, McpLinks links) {
            List<String> paths = CampaignMapService.getMapPaths(campaign);
            String newest = paths.isEmpty() ? null : links.absolute(paths.get(paths.size() - 1));
            int selected = campaign.selectedMapIndex == null ? 0 : campaign.selectedMapIndex;
            return new McpMapResult(campaign.id, campaign.name, paths.size(), CampaignMapService.MAX_MAPS,
                    selected + 1, newest, links.campaign(campaign.id));
        }
    }
}
