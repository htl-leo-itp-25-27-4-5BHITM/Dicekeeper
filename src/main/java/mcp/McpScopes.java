package mcp;

/** OAuth scopes an AI client must be granted in Keycloak to use the Dicekeeper MCP server. */
public final class McpScopes {

    /** Create, read and edit the user's own campaigns (as DM) and see who is in them. */
    public static final String CAMPAIGNS = "dicekeeper:campaigns";

    /** Players: join public campaigns and create their character. DMs: review submitted characters. */
    public static final String CHARACTERS = "dicekeeper:characters";

    private McpScopes() {
    }
}
