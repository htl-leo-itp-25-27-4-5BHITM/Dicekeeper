package mcp;

import campaign.CampaignActionException;
import io.quarkiverse.mcp.server.ToolCallException;

import java.util.function.Supplier;

/** Turns refused actions into tool errors the AI client can read and explain to the user. */
final class McpErrors {

    private McpErrors() {
    }

    static <T> T call(Supplier<T> action) {
        try {
            return action.get();
        } catch (CampaignActionException e) {
            throw new ToolCallException(e.getMessage());
        }
    }
}
