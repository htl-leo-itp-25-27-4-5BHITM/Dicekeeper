package mcp;

/** OAuth scopes an AI client must be granted in Keycloak to use the Dicekeeper MCP server. */
public final class McpScopes {

    /** Phase 1: create and read the user's own campaigns. */
    public static final String CAMPAIGNS = "dicekeeper:campaigns";

    private McpScopes() {
    }
}
