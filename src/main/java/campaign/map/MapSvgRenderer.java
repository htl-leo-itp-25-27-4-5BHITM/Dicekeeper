package campaign.map;

import campaign.CampaignActionException;

import java.util.LinkedHashMap;
import java.util.List;
import java.util.Locale;
import java.util.Map;

/**
 * Draws a {@link MapSpec} as an SVG battle map in Dicekeeper's style. The output contains only
 * shapes and escaped text, never scripts, links or external references, so it is safe to serve
 * from the app's own origin.
 */
public final class MapSvgRenderer {

    public static final int CELL = 50;
    public static final int MIN_SIZE = 5;
    public static final int MAX_SIZE = 60;
    public static final int MAX_AREAS = 200;
    public static final int MAX_FEATURES = 400;
    public static final int MAX_LABELS = 60;
    public static final int MAX_TEXT = 60;

    /** Terrain name -> fill colour. */
    public static final Map<String, String> TERRAINS = new LinkedHashMap<>();
    /** Terrains that get a texture pattern on top of their colour. */
    private static final Map<String, String> TERRAIN_PATTERN = Map.of(
            "water", "dk-waves", "deep_water", "dk-waves", "rock", "dk-hatch", "wood", "dk-planks",
            "forest", "dk-trees", "mountain", "dk-peaks", "swamp", "dk-reeds", "lava", "dk-waves");

    /** Feature type -> short description, also listed in the tool description. */
    public static final Map<String, String> FEATURES = new LinkedHashMap<>();

    static {
        TERRAINS.put("stone", "#d8d0c0");
        TERRAINS.put("rock", "#3a332d");
        TERRAINS.put("dirt", "#b99d72");
        TERRAINS.put("grass", "#93b36d");
        TERRAINS.put("forest", "#5e8a4c");
        TERRAINS.put("sand", "#e4d1a0");
        TERRAINS.put("water", "#7fb3cf");
        TERRAINS.put("deep_water", "#4f86a8");
        TERRAINS.put("wood", "#b8885a");
        TERRAINS.put("road", "#cdb991");
        TERRAINS.put("snow", "#eef2f4");
        TERRAINS.put("swamp", "#7d8a5a");
        TERRAINS.put("mountain", "#9b9087");
        TERRAINS.put("lava", "#d4582e");
        TERRAINS.put("carpet", "#8e3b3b");

        FEATURES.put("door", "door in a wall");
        FEATURES.put("secret_door", "hidden door (marked S)");
        FEATURES.put("stairs_up", "stairs going up");
        FEATURES.put("stairs_down", "stairs going down");
        FEATURES.put("pillar", "stone pillar");
        FEATURES.put("statue", "statue");
        FEATURES.put("altar", "altar");
        FEATURES.put("chest", "chest or treasure");
        FEATURES.put("table", "table");
        FEATURES.put("bed", "bed");
        FEATURES.put("barrel", "barrel or crate");
        FEATURES.put("trap", "trap (red X)");
        FEATURES.put("torch", "torch or light");
        FEATURES.put("campfire", "campfire");
        FEATURES.put("well", "well");
        FEATURES.put("tree", "tree");
        FEATURES.put("bush", "bush");
        FEATURES.put("rock", "boulder");
        FEATURES.put("tent", "tent");
        FEATURES.put("house", "house or building");
        FEATURES.put("tower", "tower");
        FEATURES.put("bridge", "bridge");
        FEATURES.put("portal", "magic circle or portal");
        FEATURES.put("monster", "creature spawn point (red)");
        FEATURES.put("start", "party start point (blue)");
    }

    private MapSvgRenderer() {
    }

    /** Checks sizes, counts, terrains and feature types; throws with a message the AI can act on. */
    public static void validate(MapSpec spec) {
        if (spec == null) {
            throw CampaignActionException.invalid("Map description is required");
        }
        if (spec.width() < MIN_SIZE || spec.width() > MAX_SIZE || spec.height() < MIN_SIZE || spec.height() > MAX_SIZE) {
            throw CampaignActionException.invalid(
                    "Map width and height must be between " + MIN_SIZE + " and " + MAX_SIZE + " cells");
        }
        terrain(spec.baseTerrain() == null ? "rock" : spec.baseTerrain());
        List<MapSpec.Area> areas = nullToEmpty(spec.areas());
        List<MapSpec.Feature> features = nullToEmpty(spec.features());
        List<MapSpec.Label> labels = nullToEmpty(spec.labels());
        if (areas.size() > MAX_AREAS || features.size() > MAX_FEATURES || labels.size() > MAX_LABELS) {
            throw CampaignActionException.invalid("A map can have at most " + MAX_AREAS + " areas, "
                    + MAX_FEATURES + " features and " + MAX_LABELS + " labels");
        }
        for (MapSpec.Area area : areas) {
            terrain(area.terrain());
            if (area.width() < 1 || area.height() < 1 || area.x() < 0 || area.y() < 0
                    || area.x() + area.width() > spec.width() || area.y() + area.height() > spec.height()) {
                throw CampaignActionException.invalid("Area '" + nullToEmpty(area.label()) + "' at " + area.x() + ","
                        + area.y() + " (" + area.width() + "x" + area.height() + ") must lie inside the "
                        + spec.width() + "x" + spec.height() + " map");
            }
        }
        for (MapSpec.Feature feature : features) {
            String type = feature.type() == null ? "" : feature.type().toLowerCase(Locale.ROOT);
            if (!FEATURES.containsKey(type)) {
                throw CampaignActionException.invalid("Unknown feature type '" + feature.type()
                        + "'. Allowed: " + String.join(", ", FEATURES.keySet()));
            }
            checkInside(feature.x(), feature.y(), spec, "Feature " + type);
        }
        for (MapSpec.Label label : labels) {
            if (label.text() == null || label.text().isBlank()) {
                throw CampaignActionException.invalid("Labels need a text");
            }
            checkInside(label.x(), label.y(), spec, "Label '" + label.text() + "'");
        }
    }

    public static String render(MapSpec spec) {
        validate(spec);
        int w = spec.width() * CELL;
        int h = spec.height() * CELL;
        StringBuilder svg = new StringBuilder(64 * 1024);
        svg.append("<svg xmlns=\"http://www.w3.org/2000/svg\" width=\"").append(w).append("\" height=\"").append(h)
                .append("\" viewBox=\"0 0 ").append(w).append(' ').append(h).append("\" font-family=\"Georgia, serif\">\n");
        defs(svg);

        String base = spec.baseTerrain() == null ? "rock" : spec.baseTerrain().toLowerCase(Locale.ROOT);
        rect(svg, 0, 0, w, h, TERRAINS.get(base), null);
        pattern(svg, base, 0, 0, w, h);

        List<MapSpec.Area> areas = nullToEmpty(spec.areas());
        for (MapSpec.Area area : areas) {
            String terrain = area.terrain().toLowerCase(Locale.ROOT);
            int x = area.x() * CELL, y = area.y() * CELL, aw = area.width() * CELL, ah = area.height() * CELL;
            rect(svg, x, y, aw, ah, TERRAINS.get(terrain), null);
            pattern(svg, terrain, x, y, aw, ah);
        }
        // Walls after all floors, so a corridor drawn later does not cover a room's wall.
        for (MapSpec.Area area : areas) {
            if (Boolean.TRUE.equals(area.walls())) {
                svg.append("<rect x=\"").append(area.x() * CELL).append("\" y=\"").append(area.y() * CELL)
                        .append("\" width=\"").append(area.width() * CELL).append("\" height=\"").append(area.height() * CELL)
                        .append("\" fill=\"none\" stroke=\"#2a211b\" stroke-width=\"8\" stroke-linejoin=\"round\"/>\n");
            }
        }
        if (spec.showGrid()) {
            svg.append("<rect width=\"").append(w).append("\" height=\"").append(h).append("\" fill=\"url(#dk-grid)\"/>\n");
        }
        for (MapSpec.Feature feature : nullToEmpty(spec.features())) {
            feature(svg, feature);
        }
        for (MapSpec.Area area : areas) {
            if (area.label() != null && !area.label().isBlank()) {
                text(svg, area.label(), (area.x() + area.width() / 2.0) * CELL, (area.y() + area.height() / 2.0) * CELL, 22, "#1f1a15");
            }
        }
        for (MapSpec.Label label : nullToEmpty(spec.labels())) {
            text(svg, label.text(), label.x() * CELL, label.y() * CELL, 26, "#1f1a15");
        }
        if (spec.title() != null && !spec.title().isBlank()) {
            String title = clip(spec.title());
            int bw = Math.min(w - 20, 40 + title.length() * 16);
            svg.append("<rect x=\"10\" y=\"10\" width=\"").append(bw)
                    .append("\" height=\"46\" rx=\"6\" fill=\"#f3e8cf\" stroke=\"#6b5638\" stroke-width=\"2\" opacity=\"0.92\"/>\n");
            svg.append("<text x=\"").append(10 + bw / 2).append("\" y=\"41\" text-anchor=\"middle\" font-size=\"24\" fill=\"#3b2f22\">")
                    .append(escape(title)).append("</text>\n");
        }
        compass(svg, w - 45, h - 45);
        svg.append("</svg>\n");
        return svg.toString();
    }

    // ---- drawing helpers ------------------------------------------------------------------------

    private static void defs(StringBuilder svg) {
        svg.append("<defs>\n")
                .append("<pattern id=\"dk-grid\" width=\"").append(CELL).append("\" height=\"").append(CELL)
                .append("\" patternUnits=\"userSpaceOnUse\"><path d=\"M ").append(CELL).append(" 0 L 0 0 0 ").append(CELL)
                .append("\" fill=\"none\" stroke=\"#000\" stroke-opacity=\"0.22\" stroke-width=\"1\"/></pattern>\n")
                .append("<pattern id=\"dk-waves\" width=\"40\" height=\"20\" patternUnits=\"userSpaceOnUse\">")
                .append("<path d=\"M0 10 Q10 4 20 10 T40 10\" fill=\"none\" stroke=\"#fff\" stroke-opacity=\"0.45\" stroke-width=\"2\"/></pattern>\n")
                .append("<pattern id=\"dk-hatch\" width=\"14\" height=\"14\" patternUnits=\"userSpaceOnUse\">")
                .append("<path d=\"M0 14 L14 0\" stroke=\"#000\" stroke-opacity=\"0.35\" stroke-width=\"2\"/></pattern>\n")
                .append("<pattern id=\"dk-planks\" width=\"50\" height=\"12\" patternUnits=\"userSpaceOnUse\">")
                .append("<path d=\"M0 12 H50 M25 0 V12\" stroke=\"#5c3d22\" stroke-opacity=\"0.45\" stroke-width=\"1.5\"/></pattern>\n")
                .append("<pattern id=\"dk-trees\" width=\"50\" height=\"50\" patternUnits=\"userSpaceOnUse\">")
                .append("<circle cx=\"14\" cy=\"16\" r=\"10\" fill=\"#3f6b33\" opacity=\"0.7\"/><circle cx=\"36\" cy=\"34\" r=\"12\" fill=\"#3f6b33\" opacity=\"0.7\"/></pattern>\n")
                .append("<pattern id=\"dk-peaks\" width=\"50\" height=\"50\" patternUnits=\"userSpaceOnUse\">")
                .append("<path d=\"M5 42 L22 12 L39 42 Z\" fill=\"#6f655d\" opacity=\"0.8\"/><path d=\"M22 12 L27 21 L17 21 Z\" fill=\"#f4f4f4\"/></pattern>\n")
                .append("<pattern id=\"dk-reeds\" width=\"30\" height=\"30\" patternUnits=\"userSpaceOnUse\">")
                .append("<path d=\"M8 26 V12 M12 26 V9 M16 26 V14\" stroke=\"#4b5a2d\" stroke-width=\"2\"/></pattern>\n")
                .append("</defs>\n");
    }

    private static void pattern(StringBuilder svg, String terrain, int x, int y, int w, int h) {
        String pattern = TERRAIN_PATTERN.get(terrain);
        if (pattern != null) {
            rect(svg, x, y, w, h, "url(#" + pattern + ")", null);
        }
    }

    private static void rect(StringBuilder svg, double x, double y, double w, double h, String fill, String extra) {
        svg.append("<rect x=\"").append(num(x)).append("\" y=\"").append(num(y)).append("\" width=\"").append(num(w))
                .append("\" height=\"").append(num(h)).append("\" fill=\"").append(fill).append('"');
        if (extra != null) {
            svg.append(' ').append(extra);
        }
        svg.append("/>\n");
    }

    private static void feature(StringBuilder svg, MapSpec.Feature f) {
        double cx = (f.x() + 0.5) * CELL, cy = (f.y() + 0.5) * CELL, r = CELL * 0.38;
        String type = f.type().toLowerCase(Locale.ROOT);
        svg.append("<g>");
        switch (type) {
            case "door" -> rect(svg, cx - r, cy - 8, 2 * r, 16, "#8a5a2b", "stroke=\"#3b2614\" stroke-width=\"3\"");
            case "secret_door" -> {
                rect(svg, cx - r, cy - 8, 2 * r, 16, "#8b8378", "stroke=\"#3b3026\" stroke-width=\"2\" stroke-dasharray=\"4 3\"");
                glyph(svg, "S", cx, cy, "#1f1a15");
            }
            case "stairs_up", "stairs_down" -> {
                rect(svg, cx - r, cy - r, 2 * r, 2 * r, "#c9c0ae", "stroke=\"#3b3026\" stroke-width=\"2\"");
                for (int i = 1; i < 5; i++) {
                    double ly = cy - r + i * (2 * r / 5);
                    svg.append("<line x1=\"").append(num(cx - r)).append("\" y1=\"").append(num(ly)).append("\" x2=\"")
                            .append(num(cx + r)).append("\" y2=\"").append(num(ly)).append("\" stroke=\"#3b3026\" stroke-width=\"2\"/>");
                }
                glyph(svg, "stairs_up".equals(type) ? "▲" : "▼", cx, cy, "#1f1a15");
            }
            case "pillar" -> circle(svg, cx, cy, r * 0.8, "#9e978b", "#3b3026");
            case "statue" -> {
                circle(svg, cx, cy, r, "#b9b2a6", "#3b3026");
                circle(svg, cx, cy - 4, r * 0.4, "#e2ddd3", "#3b3026");
            }
            case "altar" -> rect(svg, cx - r, cy - r * 0.6, 2 * r, 1.2 * r, "#ece6da", "stroke=\"#6b5638\" stroke-width=\"3\"");
            case "chest" -> rect(svg, cx - r * 0.8, cy - r * 0.55, 1.6 * r, 1.1 * r, "#a0692f", "stroke=\"#d9a441\" stroke-width=\"3\"");
            case "table" -> rect(svg, cx - r, cy - r * 0.6, 2 * r, 1.2 * r, "#9a6b3f", "stroke=\"#4a3018\" stroke-width=\"2\"");
            case "bed" -> {
                rect(svg, cx - r * 0.6, cy - r, 1.2 * r, 2 * r, "#e9e1d0", "stroke=\"#4a3018\" stroke-width=\"2\"");
                rect(svg, cx - r * 0.6, cy - r * 0.2, 1.2 * r, 1.2 * r, "#7d4a8c", null);
            }
            case "barrel" -> circle(svg, cx, cy, r * 0.7, "#8c5d33", "#3b2614");
            case "trap" -> svg.append("<path d=\"M").append(num(cx - r)).append(' ').append(num(cy - r)).append(" L")
                    .append(num(cx + r)).append(' ').append(num(cy + r)).append(" M").append(num(cx + r)).append(' ')
                    .append(num(cy - r)).append(" L").append(num(cx - r)).append(' ').append(num(cy + r))
                    .append("\" stroke=\"#c0392b\" stroke-width=\"6\" stroke-linecap=\"round\"/>");
            case "torch" -> {
                circle(svg, cx, cy, r * 0.9, "#ffd36b", null, "opacity=\"0.45\"");
                circle(svg, cx, cy, r * 0.35, "#ff8c1a", "#7a3b00");
            }
            case "campfire" -> {
                circle(svg, cx, cy, r, "#ffb347", null, "opacity=\"0.4\"");
                svg.append("<path d=\"M").append(num(cx)).append(' ').append(num(cy - r * 0.7)).append(" Q").append(num(cx + r * 0.6))
                        .append(' ').append(num(cy)).append(' ').append(num(cx)).append(' ').append(num(cy + r * 0.5)).append(" Q")
                        .append(num(cx - r * 0.6)).append(' ').append(num(cy)).append(' ').append(num(cx)).append(' ').append(num(cy - r * 0.7))
                        .append(" Z\" fill=\"#e2541b\"/>");
            }
            case "well" -> {
                circle(svg, cx, cy, r, "#9e978b", "#3b3026");
                circle(svg, cx, cy, r * 0.55, "#2f5e7a", null);
            }
            case "tree" -> {
                circle(svg, cx, cy, r * 1.15, "#3f6b33", "#2b4a23");
                circle(svg, cx - 5, cy - 5, r * 0.5, "#5b8c45", null);
            }
            case "bush" -> circle(svg, cx, cy, r * 0.7, "#5b8c45", "#2b4a23");
            case "rock" -> svg.append("<path d=\"M").append(num(cx - r)).append(' ').append(num(cy + r * 0.5)).append(" L")
                    .append(num(cx - r * 0.4)).append(' ').append(num(cy - r * 0.8)).append(" L").append(num(cx + r * 0.7))
                    .append(' ').append(num(cy - r * 0.5)).append(" L").append(num(cx + r)).append(' ').append(num(cy + r * 0.6))
                    .append(" Z\" fill=\"#8d8579\" stroke=\"#3b3026\" stroke-width=\"2\"/>");
            case "tent" -> svg.append("<path d=\"M").append(num(cx - r)).append(' ').append(num(cy + r)).append(" L")
                    .append(num(cx)).append(' ').append(num(cy - r)).append(" L").append(num(cx + r)).append(' ')
                    .append(num(cy + r)).append(" Z\" fill=\"#c9a66b\" stroke=\"#5c4425\" stroke-width=\"2\"/>");
            case "house" -> {
                rect(svg, cx - r, cy - r * 0.7, 2 * r, 1.7 * r, "#c98f5a", "stroke=\"#4a3018\" stroke-width=\"2\"");
                svg.append("<path d=\"M").append(num(cx - r)).append(' ').append(num(cy - r * 0.7)).append(" L").append(num(cx))
                        .append(' ').append(num(cy - r * 1.3)).append(" L").append(num(cx + r)).append(' ').append(num(cy - r * 0.7))
                        .append(" Z\" fill=\"#8e3b3b\" stroke=\"#4a3018\" stroke-width=\"2\"/>");
            }
            case "tower" -> {
                circle(svg, cx, cy, r * 1.1, "#a39b8e", "#3b3026");
                circle(svg, cx, cy, r * 0.5, "#6f675c", null);
            }
            case "bridge" -> rect(svg, cx - r * 1.2, cy - r * 0.5, 2.4 * r, r, "#9a6b3f", "stroke=\"#4a3018\" stroke-width=\"2\"");
            case "portal" -> {
                circle(svg, cx, cy, r, "none", "#7b4bc4", "stroke-dasharray=\"5 3\"");
                circle(svg, cx, cy, r * 0.55, "#b18cf0", "#7b4bc4", "opacity=\"0.8\"");
            }
            case "monster" -> circle(svg, cx, cy, r * 0.75, "#c0392b", "#5e1a13");
            case "start" -> circle(svg, cx, cy, r * 0.75, "#2e6fb7", "#163a63");
            default -> throw new IllegalStateException("validated before: " + type);
        }
        svg.append("</g>\n");
        if (f.label() != null && !f.label().isBlank()) {
            text(svg, f.label(), cx, cy + CELL * 0.75, 16, "#1f1a15");
        }
    }

    private static void circle(StringBuilder svg, double cx, double cy, double r, String fill, String stroke) {
        circle(svg, cx, cy, r, fill, stroke, null);
    }

    private static void circle(StringBuilder svg, double cx, double cy, double r, String fill, String stroke, String extra) {
        svg.append("<circle cx=\"").append(num(cx)).append("\" cy=\"").append(num(cy)).append("\" r=\"").append(num(r))
                .append("\" fill=\"").append(fill).append('"');
        if (stroke != null) {
            svg.append(" stroke=\"").append(stroke).append("\" stroke-width=\"2\"");
        }
        if (extra != null) {
            svg.append(' ').append(extra);
        }
        svg.append("/>");
    }

    private static void glyph(StringBuilder svg, String glyph, double cx, double cy, String color) {
        svg.append("<text x=\"").append(num(cx)).append("\" y=\"").append(num(cy + 6)).append("\" text-anchor=\"middle\" font-size=\"18\" font-weight=\"bold\" fill=\"")
                .append(color).append("\">").append(escape(glyph)).append("</text>");
    }

    private static void text(StringBuilder svg, String value, double x, double y, int size, String color) {
        svg.append("<text x=\"").append(num(x)).append("\" y=\"").append(num(y + size * 0.35))
                .append("\" text-anchor=\"middle\" font-size=\"").append(size).append("\" fill=\"").append(color)
                .append("\" stroke=\"#f6eedc\" stroke-width=\"4\" paint-order=\"stroke\">")
                .append(escape(clip(value))).append("</text>\n");
    }

    private static void compass(StringBuilder svg, int cx, int cy) {
        svg.append("<g opacity=\"0.85\"><circle cx=\"").append(cx).append("\" cy=\"").append(cy)
                .append("\" r=\"28\" fill=\"#f3e8cf\" stroke=\"#6b5638\" stroke-width=\"2\"/>")
                .append("<path d=\"M").append(cx).append(' ').append(cy - 22).append(" L").append(cx + 7).append(' ').append(cy)
                .append(" L").append(cx).append(' ').append(cy + 22).append(" L").append(cx - 7).append(' ').append(cy)
                .append(" Z\" fill=\"#6b5638\"/><text x=\"").append(cx).append("\" y=\"").append(cy - 30)
                .append("\" text-anchor=\"middle\" font-size=\"14\" fill=\"#3b2f22\">N</text></g>\n");
    }

    // ---- validation helpers ---------------------------------------------------------------------

    private static String terrain(String value) {
        String key = value == null ? "" : value.toLowerCase(Locale.ROOT);
        if (!TERRAINS.containsKey(key)) {
            throw CampaignActionException.invalid("Unknown terrain '" + value + "'. Allowed: " + String.join(", ", TERRAINS.keySet()));
        }
        return key;
    }

    private static void checkInside(double x, double y, MapSpec spec, String what) {
        if (Double.isNaN(x) || Double.isNaN(y) || x < 0 || y < 0 || x >= spec.width() || y >= spec.height()) {
            throw CampaignActionException.invalid(what + " at " + x + "," + y + " lies outside the "
                    + spec.width() + "x" + spec.height() + " map");
        }
    }

    private static <T> List<T> nullToEmpty(List<T> list) {
        return list == null ? List.of() : list;
    }

    private static String nullToEmpty(String value) {
        return value == null ? "" : value;
    }

    private static String clip(String value) {
        String trimmed = value.strip();
        return trimmed.length() > MAX_TEXT ? trimmed.substring(0, MAX_TEXT) : trimmed;
    }

    static String escape(String value) {
        StringBuilder out = new StringBuilder(value.length());
        for (int i = 0; i < value.length(); i++) {
            char c = value.charAt(i);
            switch (c) {
                case '&' -> out.append("&amp;");
                case '<' -> out.append("&lt;");
                case '>' -> out.append("&gt;");
                case '"' -> out.append("&quot;");
                case '\'' -> out.append("&#39;");
                default -> {
                    if (c >= 0x20 || c == '\t') {
                        out.append(c);
                    }
                }
            }
        }
        return out.toString();
    }

    private static String num(double value) {
        if (value == Math.rint(value)) {
            return Long.toString((long) value);
        }
        return String.format(Locale.ROOT, "%.1f", value);
    }
}
