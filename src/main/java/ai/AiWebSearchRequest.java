package ai;

/**
 * Anfrage an ein (günstiges) Modell mit eingebauter Websuche des Anbieters.
 * maxSearches begrenzt die Zahl der Suchen und damit die Kosten (Anbieter rechnen pro Suche ab).
 */
public record AiWebSearchRequest(String model, String systemPrompt, String userPrompt, int maxSearches,
                                 long maxOutputTokens) {
}
