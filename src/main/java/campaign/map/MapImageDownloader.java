package campaign.map;

import campaign.CampaignActionException;
import jakarta.enterprise.context.ApplicationScoped;
import org.eclipse.microprofile.config.inject.ConfigProperty;
import org.jboss.logging.Logger;

import java.io.IOException;
import java.io.InputStream;
import java.net.InetAddress;
import java.net.URI;
import java.net.UnknownHostException;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;
import java.time.Duration;
import java.util.List;
import java.util.Locale;

/**
 * Downloads a map image that an AI client generated itself (e.g. ChatGPT) from the short-lived
 * download URL the client hands over. To keep the server from being used to reach other hosts,
 * only https URLs on the configured hosts are fetched, never private addresses and never redirects,
 * and only real PNG or JPEG files up to {@link #MAX_BYTES} are accepted.
 */
@ApplicationScoped
public class MapImageDownloader {

    private static final Logger LOG = Logger.getLogger(MapImageDownloader.class);
    public static final int MAX_BYTES = 20 * 1024 * 1024;

    /**
     * Host names; "*.domain" allows every host under a domain, and a "*" inside a name stands for
     * letters, digits and dashes (e.g. ChatGPT's regional Azure storage "oaisdmntpr*.blob.core.windows.net").
     */
    @ConfigProperty(name = "dicekeeper.mcp.image-download-hosts",
            defaultValue = "*.oaiusercontent.com,*.openai.com,*.chatgpt.com,oaisdmntpr*.blob.core.windows.net")
    List<String> allowedHosts;

    @ConfigProperty(name = "dicekeeper.mcp.image-download-timeout", defaultValue = "PT30S")
    Duration timeout;

    private final HttpClient http = HttpClient.newBuilder()
            .connectTimeout(Duration.ofSeconds(10))
            .followRedirects(HttpClient.Redirect.NEVER)
            .build();

    /** A downloaded image: its bytes and file extension (.png or .jpg). */
    public record DownloadedImage(byte[] bytes, String extension) {
    }

    public DownloadedImage download(String url) {
        URI uri = checkUrl(url);
        HttpRequest request = HttpRequest.newBuilder(uri).timeout(timeout).GET().build();
        try {
            HttpResponse<InputStream> response = http.send(request, HttpResponse.BodyHandlers.ofInputStream());
            try (InputStream body = response.body()) {
                if (response.statusCode() != 200) {
                    LOG.infof("MCP map image download from %s failed with HTTP %d", uri.getHost(), response.statusCode());
                    throw CampaignActionException.invalid("The image could not be downloaded (HTTP "
                            + response.statusCode() + "). Generate it again and retry.");
                }
                byte[] bytes = body.readNBytes(MAX_BYTES + 1);
                if (bytes.length > MAX_BYTES) {
                    throw CampaignActionException.invalid("The image is larger than 20 MB.");
                }
                String extension = extensionOf(bytes);
                if (extension == null) {
                    throw CampaignActionException.invalid("The file is not a PNG or JPEG image.");
                }
                return new DownloadedImage(bytes, extension);
            }
        } catch (IOException e) {
            throw CampaignActionException.invalid("The image could not be downloaded. Generate it again and retry.");
        } catch (InterruptedException e) {
            Thread.currentThread().interrupt();
            throw CampaignActionException.invalid("The download was interrupted.");
        }
    }

    URI checkUrl(String url) {
        URI uri;
        try {
            uri = url == null ? null : URI.create(url.trim());
        } catch (IllegalArgumentException e) {
            uri = null;
        }
        if (uri == null || !"https".equalsIgnoreCase(uri.getScheme()) || uri.getHost() == null
                || uri.getUserInfo() != null || (uri.getPort() != -1 && uri.getPort() != 443)) {
            LOG.infof("MCP map image download refused: not an https URL (scheme %s)",
                    uri == null ? "none" : uri.getScheme());
            throw CampaignActionException.invalid("The image needs an https download URL from the AI client.");
        }
        String host = uri.getHost().toLowerCase(Locale.ROOT);
        if (!isAllowedHost(host)) {
            LOG.infof("MCP map image download refused for host %s (see dicekeeper.mcp.image-download-hosts)", host);
            throw CampaignActionException.invalid("Images can only be taken from the AI client's own file storage. "
                    + "The host " + host + " is not allowed; the Dicekeeper admin can add it to "
                    + "dicekeeper.mcp.image-download-hosts.");
        }
        try {
            for (InetAddress address : InetAddress.getAllByName(host)) {
                if (address.isLoopbackAddress() || address.isSiteLocalAddress() || address.isLinkLocalAddress()
                        || address.isAnyLocalAddress() || address.isMulticastAddress()) {
                    LOG.infof("MCP map image download refused: host %s resolves to a private address", host);
                    throw CampaignActionException.invalid("The image host " + host + " resolves to a private address.");
                }
            }
        } catch (UnknownHostException e) {
            throw CampaignActionException.invalid("The image's download host is unknown.");
        }
        return uri;
    }

    boolean isAllowedHost(String host) {
        for (String raw : allowedHosts) {
            String allowed = raw.trim().toLowerCase(Locale.ROOT);
            if (allowed.isEmpty()) {
                continue;
            }
            if (allowed.startsWith("*.")) {
                String domain = allowed.substring(2);
                if (host.equals(domain) || host.endsWith("." + domain)) {
                    return true;
                }
            } else if (allowed.contains("*")) {
                String regex = java.util.Arrays.stream(allowed.split("\\*", -1))
                        .map(java.util.regex.Pattern::quote)
                        .collect(java.util.stream.Collectors.joining("[a-z0-9-]*"));
                if (host.matches(regex)) {
                    return true;
                }
            } else if (host.equals(allowed)) {
                return true;
            }
        }
        return false;
    }

    /** Checks the magic bytes, so only real PNG or JPEG files are stored. */
    public static String extensionOf(byte[] bytes) {
        if (bytes.length > 8 && (bytes[0] & 0xff) == 0x89 && bytes[1] == 'P' && bytes[2] == 'N' && bytes[3] == 'G') {
            return ".png";
        }
        if (bytes.length > 3 && (bytes[0] & 0xff) == 0xff && (bytes[1] & 0xff) == 0xd8 && (bytes[2] & 0xff) == 0xff) {
            return ".jpg";
        }
        return null;
    }
}
