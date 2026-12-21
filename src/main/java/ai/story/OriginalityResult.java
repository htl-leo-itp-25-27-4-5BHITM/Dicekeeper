package ai.story;

import ai.AiWebSearchResult;
import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;

import java.util.ArrayList;
import java.util.List;
import java.util.Locale;

/**
 * Ergebnis des Originalitäts-Checks. verdict: ORIGINAL, AEHNLICH, UEBERNOMMEN oder UNKLAR (Antwort des
 * Modells nicht lesbar). UEBERNOMMEN sperrt in der Oberfläche die Übernahme in die Story.
 */
public record OriginalityResult(String verdict, String summary, List<Hit> hits, List<AiWebSearchResult.Source> sources,
                                int searches, String model) {

    public static final String ORIGINAL = "ORIGINAL";
    public static final String SIMILAR = "AEHNLICH";
    public static final String COPIED = "UEBERNOMMEN";
    public static final String UNCLEAR = "UNKLAR";

    private static final ObjectMapper JSON = new ObjectMapper();
    private static final int MAX_HITS = 10;
    private static final int MAX_FIELD = 300;

    /** Ein gefundener Bezug zu einem vorhandenen Werk. local=true: aus der eingebauten Namensliste. */
    public record Hit(String work, String element, String reason, String url, boolean local) {
    }

    /** Liest die JSON-Antwort des Prüfmodells; Text davor oder danach und Codeblöcke werden ignoriert. */
    public static OriginalityResult parse(String modelText, List<AiWebSearchResult.Source> sources, int searches,
                                          String model) {
        List<AiWebSearchResult.Source> safeSources = sources == null ? List.of() : List.copyOf(sources);
        String json = extractJsonObject(modelText);
        if (json == null) {
            return new OriginalityResult(UNCLEAR, "Die Prüfung hat keine lesbare Antwort geliefert.", List.of(),
                    safeSources, searches, model);
        }
        try {
            JsonNode root = JSON.readTree(json);
            String verdict = normalizeVerdict(root.path("urteil").asText(""));
            String summary = clip(root.path("zusammenfassung").asText(""));
            List<Hit> hits = new ArrayList<>();
            for (JsonNode hit : root.path("treffer")) {
                if (hits.size() >= MAX_HITS) {
                    break;
                }
                String work = clip(hit.path("werk").asText(""));
                String element = clip(hit.path("element").asText(""));
                if (work.isBlank() && element.isBlank()) {
                    continue;
                }
                hits.add(new Hit(work, element, clip(hit.path("grund").asText("")), safeUrl(hit.path("url").asText("")), false));
            }
            if (ORIGINAL.equals(verdict) && !hits.isEmpty()) {
                verdict = SIMILAR;
            }
            return new OriginalityResult(verdict, summary, List.copyOf(hits), safeSources, searches, model);
        } catch (Exception e) {
            return new OriginalityResult(UNCLEAR, "Die Prüfung hat keine lesbare Antwort geliefert.", List.of(),
                    safeSources, searches, model);
        }
    }

    /** Ergänzt Treffer aus der lokalen Namensliste; stuft ORIGINAL/UNKLAR dann auf AEHNLICH hoch. */
    public OriginalityResult withLocalHits(List<KnownWorks.Match> matches) {
        if (matches == null || matches.isEmpty()) {
            return this;
        }
        List<Hit> merged = new ArrayList<>();
        for (KnownWorks.Match match : matches) {
            merged.add(new Hit(match.work(), match.name(), "Eigenname aus einem bekannten Werk", "", true));
        }
        for (Hit hit : hits) {
            if (merged.size() < MAX_HITS + matches.size()) {
                merged.add(hit);
            }
        }
        String newVerdict = COPIED.equals(verdict) ? COPIED : SIMILAR;
        String newSummary = summary == null || summary.isBlank() || ORIGINAL.equals(verdict)
                ? "Der Entwurf enthält Namen aus bekannten Werken."
                : summary;
        return new OriginalityResult(newVerdict, newSummary, List.copyOf(merged), sources, searches, model);
    }

    static String normalizeVerdict(String raw) {
        String v = raw == null ? "" : raw.trim().toUpperCase(Locale.ROOT)
                .replace("Ä", "AE").replace("Ü", "UE");
        return switch (v) {
            case ORIGINAL -> ORIGINAL;
            case SIMILAR, "SIMILAR" -> SIMILAR;
            case COPIED, "COPIED", "PLAGIAT" -> COPIED;
            default -> UNCLEAR;
        };
    }

    /** Sucht das letzte JSON-Objekt mit dem Feld "urteil", sonst das erste Objekt im Text. */
    static String extractJsonObject(String text) {
        if (text == null || text.isBlank()) {
            return null;
        }
        int key = text.lastIndexOf("\"urteil\"");
        int start = key >= 0 ? text.lastIndexOf('{', key) : text.indexOf('{');
        if (start < 0) {
            return null;
        }
        int depth = 0;
        boolean inString = false;
        boolean escaped = false;
        for (int i = start; i < text.length(); i++) {
            char c = text.charAt(i);
            if (inString) {
                if (escaped) {
                    escaped = false;
                } else if (c == '\\') {
                    escaped = true;
                } else if (c == '"') {
                    inString = false;
                }
                continue;
            }
            if (c == '"') {
                inString = true;
            } else if (c == '{') {
                depth++;
            } else if (c == '}') {
                depth--;
                if (depth == 0) {
                    return text.substring(start, i + 1);
                }
            }
        }
        return null;
    }

    private static String clip(String text) {
        String value = text == null ? "" : text.replaceAll("\\s+", " ").trim();
        return value.length() <= MAX_FIELD ? value : value.substring(0, MAX_FIELD) + " …";
    }

    private static String safeUrl(String url) {
        String value = url == null ? "" : url.trim();
        return value.startsWith("https://") || value.startsWith("http://") ? clip(value) : "";
    }
}
