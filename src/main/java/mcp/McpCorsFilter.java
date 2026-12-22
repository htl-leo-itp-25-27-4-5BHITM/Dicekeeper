package mcp;

import io.quarkus.vertx.http.runtime.filters.Filters;
import io.vertx.core.http.HttpMethod;
import io.vertx.core.http.HttpServerResponse;
import io.vertx.ext.web.RoutingContext;
import jakarta.enterprise.context.ApplicationScoped;
import jakarta.enterprise.event.Observes;

/**
 * CORS for the MCP endpoint and its OAuth discovery document.
 *
 * Browser-based MCP clients (connector dialogs, MCP Inspector) read the discovery
 * metadata and the 401 challenge from the page, which needs CORS. These paths use
 * Bearer tokens only, never the session cookie, so any origin may read them and
 * credentials are not allowed. Preflight requests are answered here, before the
 * Bearer check on /mcp would reject them.
 */
@ApplicationScoped
public class McpCorsFilter {

    static final String ALLOW_HEADERS =
            "Authorization, Content-Type, Accept, Mcp-Session-Id, Mcp-Protocol-Version, Last-Event-ID";
    static final String EXPOSE_HEADERS = "WWW-Authenticate, Mcp-Session-Id, Mcp-Protocol-Version";

    void register(@Observes Filters filters) {
        // Runs before the security handlers so preflights are not answered with 401.
        filters.register(this::handle, 2_000);
    }

    void handle(RoutingContext ctx) {
        if (!isMcpPath(ctx.normalizedPath()) || ctx.request().getHeader("Origin") == null) {
            ctx.next();
            return;
        }
        HttpServerResponse response = ctx.response();
        response.putHeader("Access-Control-Allow-Origin", "*");
        response.putHeader("Access-Control-Expose-Headers", EXPOSE_HEADERS);
        response.putHeader("Vary", "Origin");

        boolean preflight = ctx.request().method() == HttpMethod.OPTIONS
                && ctx.request().getHeader("Access-Control-Request-Method") != null;
        if (preflight) {
            response.putHeader("Access-Control-Allow-Methods", "GET, POST, DELETE, OPTIONS");
            response.putHeader("Access-Control-Allow-Headers", ALLOW_HEADERS);
            response.putHeader("Access-Control-Max-Age", "600");
            response.setStatusCode(204).end();
            return;
        }
        ctx.next();
    }

    static boolean isMcpPath(String path) {
        return path != null && (path.equals("/mcp")
                || path.startsWith("/mcp/")
                || path.equals("/.well-known/oauth-protected-resource")
                || path.startsWith("/.well-known/oauth-protected-resource/"));
    }
}
