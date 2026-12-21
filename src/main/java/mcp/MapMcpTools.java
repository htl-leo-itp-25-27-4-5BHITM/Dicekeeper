package mcp;

import campaign.Campaign;
import campaign.CampaignActionException;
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
