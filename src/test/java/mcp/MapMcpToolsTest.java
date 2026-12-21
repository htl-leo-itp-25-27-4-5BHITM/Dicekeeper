package mcp;

import campaign.Campaign;
import campaign.map.CampaignMapService;
import campaign.map.MapSpec;
import campaign.map.MapSvgRenderer;
import io.quarkiverse.mcp.server.ToolCallException;
import io.quarkus.narayana.jta.QuarkusTransaction;
import io.quarkus.test.junit.QuarkusTest;
import io.quarkus.test.security.TestSecurity;
import jakarta.inject.Inject;
import org.eclipse.microprofile.config.inject.ConfigProperty;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;

import java.nio.file.Files;
import java.nio.file.Path;
import java.util.List;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.junit.jupiter.api.Assertions.assertTrue;

/** Only the DM adds maps over MCP, the 5-map limit holds, and drawn maps are stored like uploads. */
@QuarkusTest
class MapMcpToolsTest {

    private static final String DM = "mcp-map-dm";
    private static final String OTHER = "mcp-map-other";

    @Inject
    MapMcpTools tools;

    @Inject
    McpImageToolFilter filter;

    @ConfigProperty(name = "dicekeeper.upload-dir")
    String uploadDir;

    @BeforeEach
    void cleanUp() {
        McpTestData.deleteUsers(DM, OTHER);
    }

    private MapMcpTools.McpMapResult draw(long campaignId, Boolean select) {
        return tools.createMap(campaignId, "Krypta", 20, 12, "rock",
                List.of(new MapSpec.Area("Halle", 1, 1, 6, 5, "stone", true)),
                List.of(new MapSpec.Feature("door", 6, 3, null)),
                List.of(new MapSpec.Label("Höhle", 12, 8)), null, select);
    }

    @Test
    @TestSecurity(user = DM, roles = McpScopes.CAMPAIGNS)
    void dmDrawsAMapThatBecomesTheSelectedMap() throws Exception {
        Long campaignId = McpTestData.campaign(DM, "Kartenrunde", false);

        MapMcpTools.McpMapResult result = draw(campaignId, null);

        assertEquals(1, result.mapCount());
        assertEquals(1, result.selectedMapNumber());
        assertTrue(result.newMapUrl().startsWith("https://") && result.newMapUrl().endsWith(".svg"), result.newMapUrl());
        assertTrue(result.link().endsWith("/#/campaign/" + campaignId), result.link());

        Campaign campaign = QuarkusTransaction.requiringNew().call(() -> Campaign.findById(campaignId));
        assertTrue(campaign.mapImagePath.startsWith("/uploads/maps/campaign-" + campaignId + "-"));
        Path file = Path.of(uploadDir).resolve(campaign.mapImagePath.substring("/uploads/".length()));
        String svg = Files.readString(file);
        assertTrue(svg.contains("Halle") && svg.contains("Krypta"));

        // A second map without select keeps the first one shown.
        MapMcpTools.McpMapResult second = draw(campaignId, false);
        assertEquals(2, second.mapCount());
        assertEquals(1, second.selectedMapNumber());
    }

    @Test
    @TestSecurity(user = DM, roles = McpScopes.CAMPAIGNS)
    void aCampaignHoldsAtMostFiveMaps() {
        Long campaignId = McpTestData.campaign(DM, "Volle Runde", false);
        for (int i = 0; i < CampaignMapService.MAX_MAPS; i++) {
            draw(campaignId, null);
        }
        ToolCallException full = assertThrows(ToolCallException.class, () -> draw(campaignId, null));
        assertTrue(full.getMessage().contains("at most 5"), full.getMessage());
        // The limit is checked before any download.
        ToolCallException image = assertThrows(ToolCallException.class, () -> tools.addMapImage(campaignId,
                new MapMcpTools.McpFileRef("https://files.oaiusercontent.com/x.png", "file-1", "image/png", "x.png"), null));
        assertTrue(image.getMessage().contains("at most 5"), image.getMessage());
    }

    @Test
    @TestSecurity(user = OTHER, roles = McpScopes.CAMPAIGNS)
    void onlyTheDmAddsMaps() {
        Long campaignId = McpTestData.campaign(DM, "Fremde Runde", true);
        McpTestData.membership(campaignId, OTHER, "PLAYER");

        ToolCallException e = assertThrows(ToolCallException.class, () -> draw(campaignId, null));
        assertTrue(e.getMessage().contains("Only the DM"), e.getMessage());
        Campaign campaign = QuarkusTransaction.requiringNew().call(() -> Campaign.findById(campaignId));
        assertEquals(null, campaign.mapImagePath);
    }

    @Test
    @TestSecurity(user = DM, roles = McpScopes.CAMPAIGNS)
    void invalidDescriptionsAndForeignDownloadUrlsAreRefused() {
        Long campaignId = McpTestData.campaign(DM, "Fehlerrunde", false);
        ToolCallException terrain = assertThrows(ToolCallException.class, () -> tools.createMap(campaignId, "X", 10, 10,
                "plasma", null, null, null, null, null));
        assertTrue(terrain.getMessage().contains("Unknown terrain"), terrain.getMessage());

        for (String url : List.of("http://files.oaiusercontent.com/x.png", "https://evil.example/x.png",
                "https://localhost/x.png", "file:///etc/passwd")) {
            ToolCallException e = assertThrows(ToolCallException.class, () -> tools.addMapImage(campaignId,
                    new MapMcpTools.McpFileRef(url, "file-1", "image/png", "x.png"), null), url);
            assertFalse(e.getMessage().contains(url), "no URL echoed: " + e.getMessage());
        }
    }

    @Test
    void toolDescriptionsListExactlyTheRenderersValues() {
        assertEquals(String.join(", ", MapSvgRenderer.TERRAINS.keySet()), MapMcpTools.TERRAIN_LIST);
        assertEquals(String.join(", ", MapSvgRenderer.FEATURES.keySet()), MapMcpTools.FEATURE_LIST);
    }

    @Test
    void imageToolIsOfferedOnlyToClientsThatGenerateImages() {
        assertTrue(filter.supportsImages("openai-mcp"));
        assertTrue(filter.supportsImages("ChatGPT"));
        assertFalse(filter.supportsImages("claude-ai"));
        assertFalse(filter.supportsImages("claude-code"));
        assertTrue(filter.supportsImages(null), "unknown clients get the tool; its description guides them");
    }
}
