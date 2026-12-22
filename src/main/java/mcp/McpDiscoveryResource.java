package mcp;

import jakarta.ws.rs.GET;
import jakarta.ws.rs.Path;
import jakarta.ws.rs.Produces;
import jakarta.ws.rs.core.MediaType;
import jakarta.ws.rs.core.Response;
import org.eclipse.microprofile.config.inject.ConfigProperty;

import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;

/**
 * OAuth protected resource metadata (RFC 9728) at the root well-known path.
 *
 * Quarkus publishes the metadata for /mcp at /.well-known/oauth-protected-resource/mcp,
 * which Claude finds through the 401 challenge. Some clients (ChatGPT's connector
 * dialog) probe the root path first, so the same document is served here too.
 */
@Path("/.well-known/oauth-protected-resource")
public class McpDiscoveryResource {

    @ConfigProperty(name = "dicekeeper.mcp.resource-url")
    String resource;

    @ConfigProperty(name = "dicekeeper.mcp.authorization-server")
    String authorizationServer;

    @ConfigProperty(name = "quarkus.oidc.mcp.resource-metadata.scopes")
    List<String> scopes;

    @GET
    @Produces(MediaType.APPLICATION_JSON)
    public Response metadata() {
        Map<String, Object> body = new LinkedHashMap<>();
        body.put("resource", resource);
        body.put("authorization_servers", List.of(authorizationServer));
        body.put("scopes_supported", scopes);
        body.put("bearer_methods_supported", List.of("header"));
        return Response.ok(body)
                .header("Cache-Control", "public, max-age=300")
                .build();
    }
}
