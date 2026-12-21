package ai.provider;

import ai.AiWebSearchRequest;
import ai.AiWebSearchResult;
import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.node.ArrayNode;
import com.fasterxml.jackson.databind.node.ObjectNode;

import java.net.URI;
import java.time.Duration;
import java.util.ArrayList;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;

/**
 * Claude mit dem serverseitigen Web-Search-Tool (Messages API, Tool-Typ web_search_20250305).
 * Abrechnung beim Anbieter: pro Suche plus Tokens; max_uses begrenzt die Suchen.
 */
final class AnthropicWebSearch {

    static final URI MESSAGES = URI.create("https://api.anthropic.com/v1/messages");
    static final String TOOL_TYPE = "web_search_20250305";
    /** Lange Suchen kann die API mit stop_reason pause_turn unterbrechen; so oft wird fortgesetzt. */
    private static final int MAX_CONTINUATIONS = 2;

    private AnthropicWebSearch() {
    }

    static ObjectNode requestBody(AiWebSearchRequest request) {
        ObjectNode body = AiHttp.JSON.createObjectNode();
        body.put("model", request.model());
        body.put("max_tokens", request.maxOutputTokens());
        body.put("system", request.systemPrompt());
        ArrayNode messages = body.putArray("messages");
        ObjectNode user = messages.addObject();
        user.put("role", "user");
        user.put("content", request.userPrompt());
        ObjectNode tool = body.putArray("tools").addObject();
        tool.put("type", TOOL_TYPE);
        tool.put("name", "web_search");
        tool.put("max_uses", request.maxSearches());
        return body;
    }

    static AiWebSearchResult search(String apiKey, AiWebSearchRequest request) {
        ObjectNode body = requestBody(request);
        ArrayNode messages = (ArrayNode) body.get("messages");
        Map<String, String> headers = Map.of("x-api-key", apiKey, "anthropic-version", "2023-06-01");

        StringBuilder lastText = new StringBuilder();
        Map<String, String> sources = new LinkedHashMap<>();
        int searches = 0;
        long inputTokens = 0;
        long outputTokens = 0;
        for (int round = 0; round <= MAX_CONTINUATIONS; round++) {
            JsonNode response = AiHttp.postJson("Anthropic", MESSAGES, headers, body, Duration.ofMinutes(3));
            JsonNode content = response.path("content");
            for (JsonNode block : content) {
                String type = block.path("type").asText("");
                switch (type) {
                    case "text" -> lastText.append(block.path("text").asText(""));
                    case "server_tool_use" -> searches++;
                    case "web_search_tool_result" -> {
                        for (JsonNode result : block.path("content")) {
                            String url = result.path("url").asText("");
                            if (!url.isBlank()) {
                                sources.putIfAbsent(url, result.path("title").asText(url));
                            }
                        }
                    }
                    default -> {
                        // andere Blöcke (z. B. Zitate) brauchen wir nicht
                    }
                }
            }
            inputTokens += response.path("usage").path("input_tokens").asLong(0);
            outputTokens += response.path("usage").path("output_tokens").asLong(0);
            if (!"pause_turn".equals(response.path("stop_reason").asText(""))) {
                break;
            }
            ObjectNode assistant = messages.addObject();
            assistant.put("role", "assistant");
            assistant.set("content", content.deepCopy());
        }
        List<AiWebSearchResult.Source> list = new ArrayList<>();
        sources.forEach((url, title) -> list.add(new AiWebSearchResult.Source(title, url)));
        return new AiWebSearchResult(lastText.toString(), searches, list, inputTokens, outputTokens);
    }
}
