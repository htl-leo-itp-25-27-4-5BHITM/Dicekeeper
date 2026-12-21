package campaign.map;

import campaign.CampaignActionException;
import org.junit.jupiter.api.Test;

import java.util.List;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.junit.jupiter.api.Assertions.assertTrue;

/** The drawn maps are safe to serve as SVG and reject input the AI can fix with a clear message. */
class MapSvgRendererTest {

    private static MapSpec spec(List<MapSpec.Area> areas, List<MapSpec.Feature> features, List<MapSpec.Label> labels) {
        return new MapSpec("Krypta", 20, 12, "rock", true, areas, features, labels);
    }

    @Test
    void rendersRoomsFeaturesAndLabels() {
        String svg = MapSvgRenderer.render(spec(
                List.of(new MapSpec.Area("Halle", 1, 1, 6, 5, "stone", true)),
                List.of(new MapSpec.Feature("door", 6, 3, null), new MapSpec.Feature("monster", 3, 3, "Ghul")),
                List.of(new MapSpec.Label("Höhle", 12, 8))));
        assertTrue(svg.startsWith("<svg") || svg.startsWith("<?xml"), svg.substring(0, 40));
        assertTrue(svg.contains("Halle") && svg.contains("Ghul") && svg.contains("Höhle") && svg.contains("Krypta"));
        assertTrue(svg.contains("width=\"1000\"") && svg.contains("height=\"600\""), "20x12 cells at 50px");
    }

    @Test
    void escapesTextSoNoMarkupOrScriptCanBeInjected() {
        String svg = MapSvgRenderer.render(new MapSpec("<script>alert(1)</script>", 10, 10, "grass", false,
                List.of(new MapSpec.Area("\"/><image href=x onerror=alert(1)>", 1, 1, 3, 3, "dirt", false)),
                List.of(new MapSpec.Feature("chest", 2, 2, "a&b")),
                List.of(new MapSpec.Label("]]><foreignObject>", 5, 5))));
        String lower = svg.toLowerCase();
        assertFalse(lower.contains("<script"), svg);
        assertFalse(lower.contains("<image"), svg);
        assertFalse(lower.contains("<foreignobject"), svg);
        assertTrue(svg.contains("&lt;image"), "label text stays text: " + svg);
        assertTrue(svg.contains("a&amp;b"), svg);
    }

    @Test
    void rejectsUnknownTerrainAndFeaturesWithTheAllowedValues() {
        CampaignActionException terrain = assertThrows(CampaignActionException.class, () -> MapSvgRenderer.validate(
                new MapSpec("X", 10, 10, "plasma", true, List.of(), List.of(), List.of())));
        assertTrue(terrain.getMessage().contains("stone"), terrain.getMessage());

        CampaignActionException feature = assertThrows(CampaignActionException.class, () -> MapSvgRenderer.validate(
                spec(List.of(), List.of(new MapSpec.Feature("spaceship", 1, 1, null)), List.of())));
        assertTrue(feature.getMessage().contains("door"), feature.getMessage());
        assertEquals(400, feature.status());
    }

    @Test
    void rejectsSizesAndPositionsOutsideTheMap() {
        assertThrows(CampaignActionException.class, () -> MapSvgRenderer.validate(
                new MapSpec("X", 2, 10, "rock", true, List.of(), List.of(), List.of())));
        assertThrows(CampaignActionException.class, () -> MapSvgRenderer.validate(
                new MapSpec("X", 61, 10, "rock", true, List.of(), List.of(), List.of())));
        assertThrows(CampaignActionException.class, () -> MapSvgRenderer.validate(
                spec(List.of(new MapSpec.Area("A", 18, 1, 5, 5, "stone", true)), List.of(), List.of())));
        assertThrows(CampaignActionException.class, () -> MapSvgRenderer.validate(
                spec(List.of(), List.of(new MapSpec.Feature("door", 25, 1, null)), List.of())));
    }

    @Test
    void recognisesImagesByTheirBytes() {
        byte[] png = {(byte) 0x89, 'P', 'N', 'G', 0x0d, 0x0a, 0x1a, 0x0a, 0, 0};
        byte[] jpeg = {(byte) 0xff, (byte) 0xd8, (byte) 0xff, (byte) 0xe0};
        assertEquals(".png", MapImageDownloader.extensionOf(png));
        assertEquals(".jpg", MapImageDownloader.extensionOf(jpeg));
        assertEquals(null, MapImageDownloader.extensionOf("<svg onload=alert(1)>".getBytes()));
    }
}
