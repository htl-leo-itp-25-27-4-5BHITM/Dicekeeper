package mcp;

import campaign.Campaign;
import campaign.GameState;
import campaign.MapMarkerRecord;
import campaign.map.MapSpec;
import io.quarkiverse.mcp.server.ToolCallException;
import io.quarkus.narayana.jta.QuarkusTransaction;
import io.quarkus.test.junit.QuarkusTest;
import io.quarkus.test.security.TestSecurity;
import jakarta.inject.Inject;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;

import java.util.List;
import java.util.Map;

import static io.restassured.RestAssured.given;
import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.junit.jupiter.api.Assertions.assertTrue;

/** Maps can be listed, shown and deleted over MCP; points belong to one map and survive restarts. */
@QuarkusTest
class MapPointsMcpToolsTest {

    private static final String DM = "mcp-points-dm";
    private static final String PLAYER = "mcp-points-player";

    @Inject
    MapMcpTools maps;

    @Inject
    CampaignMcpTools campaigns;

    @Inject
    GameState gameState;

    @BeforeEach
    void cleanUp() {
        McpTestData.deleteUsers(DM, PLAYER);
    }

    private void draw(long campaignId, String title) {
        maps.createMap(campaignId, title, 10, 10, "grass", List.of(), List.of(), List.of(), null, true);
    }

    private long campaignWithTwoMaps() {
        long id = McpTestData.campaign(DM, "Punkte-Runde", false);
        draw(id, "Dorf");
        draw(id, "Höhle"); // map 2 is now shown
        return id;
    }

    @Test
    @TestSecurity(user = DM, roles = McpScopes.CAMPAIGNS)
    void pointsBelongToTheirMapAndSurviveARestart() {
        long id = campaignWithTwoMaps();

        MapMcpTools.McpPoint village = maps.addMapPoint(id, "Dorfplatz", 0.25, 0.5, null, 1, null);
        MapMcpTools.McpPoint cave = maps.addMapPoint(id, "Eingang", 0.5, 0.1, "quest", null, null);
        assertEquals("🏠", village.icon());
        assertEquals("❗", cave.icon());

        assertEquals(List.of("Dorfplatz"), labels(maps.listMapPoints(id, 1)));
        assertEquals(List.of("Eingang"), labels(maps.listMapPoints(id, 2)));
        assertEquals(List.of("Eingang"), labels(maps.listMapPoints(id, null)), "default = shown map");

        MapMcpTools.McpMapList list = maps.listMaps(id);
        assertEquals(2, list.maps().size());
        assertTrue(list.maps().get(1).shown());
        assertEquals(1, list.maps().get(0).pointCount());

        // Saved in the database: a restart (fresh live state) loads them again and new ids do not collide.
        assertEquals(2L, QuarkusTransaction.requiringNew().call(() -> MapMarkerRecord.count("campaignId", id)));
        gameState.remove(id);
        assertEquals(List.of("Dorfplatz"), labels(maps.listMapPoints(id, 1)));
        MapMcpTools.McpPoint third = maps.addMapPoint(id, "Turm", 0.9, 0.9, "checkpoint", 1, "🗼");
        assertFalse(third.id().equals(village.id()) || third.id().equals(cave.id()), third.id());

        maps.removeMapPoint(id, village.id());
        assertEquals(List.of("Turm"), labels(maps.listMapPoints(id, 1)));
    }

    @Test
    @TestSecurity(user = DM, roles = McpScopes.CAMPAIGNS)
    void deletingAMapDeletesItsPointsAndKeepsTheShownMap() {
        long id = campaignWithTwoMaps();
        maps.addMapPoint(id, "Dorfplatz", 0.2, 0.2, null, 1, null);
        maps.addMapPoint(id, "Eingang", 0.4, 0.4, null, 2, null);

        MapMcpTools.McpMapList after = maps.deleteMap(id, 1);

        assertEquals(1, after.maps().size());
        assertTrue(after.maps().get(0).shown());
        assertEquals(List.of("Eingang"), labels(maps.listMapPoints(id, 1)));
        assertEquals(1L, QuarkusTransaction.requiringNew().call(() -> MapMarkerRecord.count("campaignId", id)));
        Campaign campaign = QuarkusTransaction.requiringNew().call(() -> Campaign.findById(id));
        assertTrue(campaign.mapImagePaths.split("\n").length == 1);

        ToolCallException missing = assertThrows(ToolCallException.class, () -> maps.deleteMap(id, 5));
        assertTrue(missing.getMessage().contains("1 map"), missing.getMessage());
    }

    @Test
    @TestSecurity(user = DM, roles = McpScopes.CAMPAIGNS)
    void invalidPointsAreRefused() {
        long id = McpTestData.campaign(DM, "Leer", false);
        ToolCallException noMap = assertThrows(ToolCallException.class, () -> maps.addMapPoint(id, "X", 0.5, 0.5, null, null, null));
        assertTrue(noMap.getMessage().contains("no maps"), noMap.getMessage());

        draw(id, "Karte");
        assertThrows(ToolCallException.class, () -> maps.addMapPoint(id, "X", 1.5, 0.5, null, null, null));
        assertThrows(ToolCallException.class, () -> maps.addMapPoint(id, "X", 0.5, 0.5, "player", null, null));
        assertThrows(ToolCallException.class, () -> maps.addMapPoint(id, "X", 0.5, 0.5, null, 2, null));
        assertThrows(ToolCallException.class, () -> maps.removeMapPoint(id, "m999"));
    }

    @Test
    @TestSecurity(user = PLAYER, roles = McpScopes.CAMPAIGNS)
    void playersCannotManageMapsOrStartTheCampaign() {
        long id = McpTestData.campaign(DM, "Fremd", true);
        McpTestData.membership(id, PLAYER, "PLAYER");
        assertThrows(ToolCallException.class, () -> maps.listMaps(id));
        assertThrows(ToolCallException.class, () -> maps.addMapPoint(id, "X", 0.5, 0.5, null, null, null));
        assertThrows(ToolCallException.class, () -> maps.deleteMap(id, 1));
        ToolCallException start = assertThrows(ToolCallException.class, () -> campaigns.startCampaign(id));
        assertTrue(start.getMessage().contains("Only the DM"), start.getMessage());
    }

    @Test
    @TestSecurity(user = DM, roles = McpScopes.CAMPAIGNS)
    void dmStartsTheCampaignOnce() {
        long id = McpTestData.campaign(DM, "Startklar", true);
        GameState.CampaignGameState state = gameState.getOrCreate(id);
        state.fogExploration = "old-fog";
        state.playerHp.put(1L, 3);

        CampaignMcpTools.McpCampaign started = campaigns.startCampaign(id);

        assertTrue(started.started());
        assertTrue(started.url().endsWith("/#/campaign/" + id + "/gm"), started.url());
        assertEquals(null, state.fogExploration);
        assertTrue(state.playerHp.isEmpty());
        assertTrue(QuarkusTransaction.requiringNew().call(() -> Campaign.<Campaign>findById(id).started));
        ToolCallException again = assertThrows(ToolCallException.class, () -> campaigns.startCampaign(id));
        assertTrue(again.getMessage().contains("already started"), again.getMessage());
    }

    @Test
    @TestSecurity(user = DM, roles = McpScopes.CAMPAIGNS)
    void theWebsiteSeesOnlyThePointsOfTheShownMap() {
        long id = campaignWithTwoMaps();
        maps.addMapPoint(id, "Dorfplatz", 0.2, 0.2, null, 1, null);
        maps.addMapPoint(id, "Eingang", 0.4, 0.4, null, 2, null);

        List<Map<String, Object>> shown = given().get("/api/campaign/" + id + "/game/map-markers")
                .then().statusCode(200).extract().jsonPath().getList("$");
        assertEquals(List.of("Eingang"), shown.stream().map(m -> m.get("label")).toList());

        // A marker placed on the website goes onto the shown map.
        given().contentType("application/json")
                .body("{\"type\":\"structure\",\"label\":\"Lager\",\"x\":0.6,\"y\":0.6}")
                .post("/api/campaign/" + id + "/game/map-marker")
                .then().statusCode(200);
        maps.selectMap(id, 1);
        List<Map<String, Object>> first = given().get("/api/campaign/" + id + "/game/map-markers")
                .then().statusCode(200).extract().jsonPath().getList("$");
        assertEquals(List.of("Dorfplatz"), first.stream().map(m -> m.get("label")).toList());
        assertEquals(List.of("Eingang", "Lager"), labels(maps.listMapPoints(id, 2)));
    }

    private static List<String> labels(MapMcpTools.McpPointList list) {
        return list.points().stream().map(MapMcpTools.McpPoint::label).toList();
    }
}
