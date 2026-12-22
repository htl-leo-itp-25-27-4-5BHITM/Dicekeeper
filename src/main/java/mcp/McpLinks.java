package mcp;

import jakarta.enterprise.context.ApplicationScoped;
import org.eclipse.microprofile.config.inject.ConfigProperty;

/** Builds links into the Dicekeeper web app that the AI client can show to the user. */
@ApplicationScoped
public class McpLinks {

    @ConfigProperty(name = "dicekeeper.public-url", defaultValue = "https://dicekeeper.net")
    String publicUrl;

    public String campaign(Long campaignId) {
        return base() + "/#/campaign/" + campaignId;
    }

    /** The DM's live game table of a started campaign. */
    public String gameTable(Long campaignId) {
        return base() + "/#/campaign/" + campaignId + "/gm";
    }

    /** Turns a server path such as /uploads/maps/x.svg into a full URL. */
    public String absolute(String path) {
        return base() + (path.startsWith("/") ? path : "/" + path);
    }

    private String base() {
        return publicUrl.endsWith("/") ? publicUrl.substring(0, publicUrl.length() - 1) : publicUrl;
    }
}
