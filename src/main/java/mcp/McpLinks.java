package mcp;

import jakarta.enterprise.context.ApplicationScoped;
import org.eclipse.microprofile.config.inject.ConfigProperty;

/** Builds links into the Dicekeeper web app that the AI client can show to the user. */
@ApplicationScoped
public class McpLinks {

    @ConfigProperty(name = "dicekeeper.public-url", defaultValue = "https://dicekeeper.net")
    String publicUrl;

    public String campaign(Long campaignId) {
        String base = publicUrl.endsWith("/") ? publicUrl.substring(0, publicUrl.length() - 1) : publicUrl;
        return base + "/#/campaign/" + campaignId;
    }
}
