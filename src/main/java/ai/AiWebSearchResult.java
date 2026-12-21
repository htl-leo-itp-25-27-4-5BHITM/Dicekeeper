package ai;

import java.util.List;

/**
 * Ergebnis einer Anfrage mit Websuche: Antworttext des Modells, Zahl der Suchen und die gefundenen Quellen.
 */
public record AiWebSearchResult(String text, int searches, List<Source> sources, Long inputTokens, Long outputTokens) {

    public record Source(String title, String url) {
    }
}
