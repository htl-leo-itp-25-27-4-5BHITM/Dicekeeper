package campaign.map;

import java.util.List;

/**
 * A battle or area map described on a square grid (one cell = 5 ft). Coordinates are cells,
 * counted from the top-left corner (0,0). Dicekeeper draws the map from this description,
 * so AI clients never send raw images or SVG.
 */
public record MapSpec(String title, int width, int height, String baseTerrain, boolean showGrid,
                      List<Area> areas, List<Feature> features, List<Label> labels) {

    /** A rectangle of terrain: a room, corridor, clearing, lake, road... Later areas are drawn on top. */
    public record Area(String label, int x, int y, int width, int height, String terrain, Boolean walls) {
    }

    /** An object on one cell, e.g. a door, stairs, a chest or a tree. */
    public record Feature(String type, double x, double y, String label) {
    }

    /** Free text on the map, e.g. a region name. */
    public record Label(String text, double x, double y) {
    }
}
