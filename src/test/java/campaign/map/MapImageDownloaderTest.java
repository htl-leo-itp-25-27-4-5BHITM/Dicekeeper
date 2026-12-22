package campaign.map;

import org.junit.jupiter.api.Test;

import java.util.List;

import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertTrue;

/** Only ChatGPT's own file storage is accepted as a download host. */
class MapImageDownloaderTest {

    private static MapImageDownloader downloader() {
        MapImageDownloader d = new MapImageDownloader();
        d.allowedHosts = List.of("*.oaiusercontent.com", "*.openai.com", "*.chatgpt.com",
                "oaisdmntpr*.blob.core.windows.net");
        return d;
    }

    @Test
    void acceptsChatGptStorageHosts() {
        MapImageDownloader d = downloader();
        assertTrue(d.isAllowedHost("oaisdmntprdenmarkeast.blob.core.windows.net"));
        assertTrue(d.isAllowedHost("oaisdmntprwestus.blob.core.windows.net"));
        assertTrue(d.isAllowedHost("sdmntprwestus.oaiusercontent.com"));
        assertTrue(d.isAllowedHost("chatgpt.com"));
    }

    @Test
    void refusesOtherHosts() {
        MapImageDownloader d = downloader();
        assertFalse(d.isAllowedHost("evil.blob.core.windows.net"));
        assertFalse(d.isAllowedHost("oaisdmntpr.evil.blob.core.windows.net.evil.example"));
        assertFalse(d.isAllowedHost("oaisdmntprx.blob.core.windows.net.evil.example"));
        assertFalse(d.isAllowedHost("x.oaisdmntprx.blob.core.windows.net"));
        assertFalse(d.isAllowedHost("evil-chatgpt.com"));
    }
}
