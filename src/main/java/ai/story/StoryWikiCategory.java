package ai.story;

import java.util.Locale;

/**
 * Kategorien der Story-Wiki-Seiten. Die Reihenfolge ist zugleich die Priorität, mit der Seiten in den
 * KI-Kontext kommen, wenn nicht alle hineinpassen.
 */
public enum StoryWikiCategory {
    HANDLUNG,
    GEHEIMNIS,
    NSC,
    FRAKTION,
    ORT,
    GEGENSTAND,
    SONSTIGES;

    /** Liest auch Kleinschreibung und Umlaut-Varianten; null bei Unbekanntem. */
    public static StoryWikiCategory parse(String raw) {
        if (raw == null || raw.isBlank()) {
            return null;
        }
        String normalized = raw.trim().toUpperCase(Locale.ROOT)
                .replace("Ä", "AE").replace("Ö", "OE").replace("Ü", "UE");
        return switch (normalized) {
            case "NPC", "NSCS", "NPCS", "PERSON", "FIGUR" -> NSC;
            case "PLOT", "STORY" -> HANDLUNG;
            case "ITEM", "ARTEFAKT" -> GEGENSTAND;
            default -> {
                try {
                    yield valueOf(normalized);
                } catch (IllegalArgumentException e) {
                    yield null;
                }
            }
        };
    }
}
