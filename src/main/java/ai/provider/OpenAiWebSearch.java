package ai.provider;

import ai.AiWebSearchRequest;
import ai.AiWebSearchResult;
import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.node.ObjectNode;

import java.net.URI;
import java.time.Duration;
import java.util.ArrayList;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Locale;
import java.util.Map;
import java.util.regex.Pattern;

/**
 * OpenAI Responses API mit dem eingebauten Tool web_search. max_tool_calls begrenzt die Suchen.
 */
final class OpenAiWebSearch {

    static final URI RESPONSES = URI.create("https://api.openai.com/v1/responses");
    private static final Pattern REASONING_MODEL = Pattern.compile("^(gpt-5|o\\d).*");

    private OpenAiWebSearch() {
    }

    static ObjectNode requestBody(AiWebSearchRequest request) {
        ObjectNode body = AiHttp.JSON.createObjectNode();
        body.put("model", request.model());
        body.put("instructions", request.systemPrompt());
        body.put("input", request.userPrompt());
        body.put("max_output_tokens", request.maxOutputTokens());
        body.put("max_tool_calls", request.maxSearches());
        body.put("store", false);
        body.putArray("tools").addObject().put("type", "web_search");
        if (REASONING_MODEL.matcher(request.model().toLowerCase(Locale.ROOT)).matches()) {
            body.putObject("reasoning").put("effort", "low");
        }
        return body;
    }

    static AiWebSearchResult search(String apiKey, AiWebSearchRequest request) {
        JsonNode response = AiHttp.postJson("OpenAI", RESPONSES, Map.of("Authorization", "Bearer " + apiKey),
                requestBody(request), Duration.ofMinutes(3));
        StringBuilder text = new StringBuilder();
        Map<String, String> sources = new LinkedHashMap<>();
        int searches = 0;
        for (JsonNode item : response.path("output")) {
            String type = item.path("type").asText("");
            if ("web_search_call".equals(type)) {
                searches++;
            } else if ("message".equals(type)) {
                for (JsonNode part : item.path("content")) {
                    if (!"output_text".equals(part.path("type").asText(""))) {
                        continue;
                    }
                    text.append(part.path("text").asText(""));
                    for (JsonNode annotation : part.path("annotations")) {
                        String url = annotation.path("url").asText("");
                        if (!url.isBlank()) {
                            sources.putIfAbsent(url, annotation.path("title").asText(url));
                        }
                    }
                }
            }
        }
        List<AiWebSearchResult.Source> list = new ArrayList<>();
        sources.forEach((url, title) -> list.add(new AiWebSearchResult.Source(title, url)));
        JsonNode usage = response.path("usage");
        return new AiWebSearchResult(text.toString(), searches, list,
                usage.path("input_tokens").asLong(0), usage.path("output_tokens").asLong(0));
    }
}
