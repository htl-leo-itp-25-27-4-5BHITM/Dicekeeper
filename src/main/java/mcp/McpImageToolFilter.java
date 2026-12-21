package mcp;

import io.quarkiverse.mcp.server.FilterContext;
import io.quarkiverse.mcp.server.Implementation;
import io.quarkiverse.mcp.server.InitialRequest;
import io.quarkiverse.mcp.server.ToolFilter;
import io.quarkiverse.mcp.server.ToolManager;
import jakarta.inject.Singleton;
import org.eclipse.microprofile.config.inject.ConfigProperty;

import java.util.List;
import java.util.Locale;

/**
 * Offers {@code add_map_image} only to AI clients that can generate images and hand them over as a
 * file (ChatGPT). Claude and other clients see only {@code create_map}, so they never offer the user a
 * painted map they cannot deliver. A client that does not say who it is still gets the tool; its
 * description tells it to use create_map if it cannot generate images.
 */
@Singleton
public class McpImageToolFilter implements ToolFilter {

    /** Parts of the MCP client name (clientInfo.name) of clients that can pass generated images. */
    @ConfigProperty(name = "dicekeeper.mcp.image-clients", defaultValue = "openai,chatgpt")
    List<String> imageClients;

    @Override
    public boolean test(ToolManager.ToolInfo tool, FilterContext context) {
        if (!MapMcpTools.ADD_MAP_IMAGE.equals(tool.name())) {
            return true;
        }
        InitialRequest initial = context.connection() == null ? null : context.connection().initialRequest();
        Implementation client = initial == null ? null : initial.implementation();
        return supportsImages(client == null ? null : client.name());
    }

    boolean supportsImages(String clientName) {
        if (clientName == null || clientName.isBlank() || Implementation.UNKNOWN.name().equals(clientName)) {
            return true;
        }
        String name = clientName.toLowerCase(Locale.ROOT);
        return imageClients.stream().map(c -> c.trim().toLowerCase(Locale.ROOT))
                .anyMatch(c -> !c.isEmpty() && name.contains(c));
    }
}
