package ai.provider;

import ai.AiProviderException;
import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;

import java.io.IOException;
import java.net.ProxySelector;
import java.net.URI;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;
import java.nio.charset.StandardCharsets;
import java.time.Duration;
import java.util.Map;

/**
 * Kleiner JSON-über-HTTP-Helfer für Anbieter-Funktionen, die die SDKs (noch) nicht typisiert anbieten,
 * hier die serverseitige Websuche. Keys gehen nur in Header, nie in Logs oder Fehlermeldungen.
 */
final class AiHttp {

    static final ObjectMapper JSON = new ObjectMapper();

    private static final HttpClient CLIENT = buildClient();

    private AiHttp() {
    }

    private static HttpClient buildClient() {
        HttpClient.Builder builder = HttpClient.newBuilder()
                .connectTimeout(Duration.ofSeconds(20))
                .version(HttpClient.Version.HTTP_1_1);
        ProxySelector proxy = ProxySelector.getDefault();
        if (proxy != null) {
            builder.proxy(proxy);
        }
        return builder.build();
    }

    static JsonNode postJson(String providerName, URI uri, Map<String, String> headers, JsonNode body, Duration timeout) {
        try {
            HttpRequest.Builder request = HttpRequest.newBuilder(uri)
                    .timeout(timeout)
                    .header("Content-Type", "application/json")
                    .POST(HttpRequest.BodyPublishers.ofString(JSON.writeValueAsString(body), StandardCharsets.UTF_8));
            headers.forEach(request::header);
            HttpResponse<String> response = CLIENT.send(request.build(),
                    HttpResponse.BodyHandlers.ofString(StandardCharsets.UTF_8));
            int status = response.statusCode();
            if (status < 200 || status >= 300) {
                throw new AiProviderException(AiProviderException.categoryForStatus(status),
                        providerName + " HTTP " + status, null);
            }
            return JSON.readTree(response.body());
        } catch (InterruptedException e) {
            Thread.currentThread().interrupt();
            throw new AiProviderException(AiProviderException.Category.UNAVAILABLE, providerName + " unterbrochen", e);
        } catch (IOException e) {
            throw new AiProviderException(AiProviderException.Category.UNAVAILABLE, providerName + " I/O", e);
        }
    }
}
