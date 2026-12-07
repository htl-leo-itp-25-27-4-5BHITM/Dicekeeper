package mcp;

import io.quarkus.security.identity.SecurityIdentity;
import org.eclipse.microprofile.jwt.JsonWebToken;

/** Reads which OAuth client (e.g. Claude or ChatGPT) sent an MCP request, for audit logs. */
final class McpClientInfo {

    private McpClientInfo() {
    }

    static String clientId(SecurityIdentity identity) {
        if (identity != null && identity.getPrincipal() instanceof JsonWebToken jwt) {
            Object azp = jwt.getClaim("azp");
            if (azp != null) {
                return azp.toString();
            }
            Object clientId = jwt.getClaim("client_id");
            if (clientId != null) {
                return clientId.toString();
            }
        }
        return "unknown";
    }
}
