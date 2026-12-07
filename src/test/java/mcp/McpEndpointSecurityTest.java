package mcp;

import io.quarkus.test.common.QuarkusTestResource;
import io.quarkus.test.junit.QuarkusTest;
import io.quarkus.test.junit.QuarkusTestProfile;
import io.quarkus.test.junit.TestProfile;
import io.quarkus.test.oidc.server.OidcWiremockTestResource;
import io.restassured.path.json.JsonPath;
import io.restassured.response.Response;
import io.smallrye.jwt.build.Jwt;
import org.junit.jupiter.api.Test;

import java.util.List;
import java.util.Map;

import static io.restassured.RestAssured.given;
import static org.hamcrest.Matchers.containsString;
import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertTrue;

/**
 * End to end over HTTP: /mcp accepts only Bearer tokens for this server that carry the
 * dicekeeper:campaigns scope, and advertises Keycloak through OAuth protected resource metadata.
 */
@QuarkusTest
@TestProfile(McpEndpointSecurityTest.OidcEnabled.class)
@QuarkusTestResource(OidcWiremockTestResource.class)
class McpEndpointSecurityTest {

    static final String RESOURCE = "https://dicekeeper.test/mcp";

    public static class OidcEnabled implements QuarkusTestProfile {
        @Override
        public Map<String, String> getConfigOverrides() {
            return Map.of(
                    "quarkus.oidc.enabled", "true",
                    "quarkus.oidc.auth-server-url", "${keycloak.url}/realms/quarkus/",
                    "quarkus.oidc.mcp.tenant-enabled", "true",
                    "dicekeeper.mcp.resource-url", RESOURCE,
                    "dicekeeper.public-url", "https://dicekeeper.test",
                    "dicekeeper.mcp.authorization-server", "https://auth.dicekeeper.test/realms/dicekeeper");
        }
    }

    private static String token(String audience, String scope) {
        return Jwt.preferredUserName("mcp-http-user")
                .issuer("https://server.example.com")
                .audience(audience)
                .claim("email", "mcp-http-user@example.com")
                .claim("azp", "claude-test-client")
                .claim("scope", scope)
                .jws().keyId("1")
                .sign("privateKey.jwk");
    }

    private static final String INITIALIZE = """
            {"jsonrpc":"2.0","id":1,"method":"initialize","params":{"protocolVersion":"2025-06-18",
             "capabilities":{},"clientInfo":{"name":"test","version":"1"}}}""";

    @Test
    void rejectsRequestsWithoutToken() {
        given().contentType("application/json").accept("application/json, text/event-stream")
                .body(INITIALIZE)
                .post("/mcp")
                .then().statusCode(401)
                .header("WWW-Authenticate", containsString("resource_metadata="));
    }

    @Test
    void rejectsTokensForOtherAudiences() {
        given().auth().oauth2(token("https://other.example/mcp", "openid dicekeeper:campaigns"))
                .contentType("application/json").accept("application/json, text/event-stream")
                .body(INITIALIZE)
                .post("/mcp")
                .then().statusCode(401);
    }

    @Test
    void rejectsTokensWithoutCampaignScope() {
        given().auth().oauth2(token(RESOURCE, "openid email"))
                .contentType("application/json").accept("application/json, text/event-stream")
                .body(INITIALIZE)
                .post("/mcp")
                .then().statusCode(403)
                .header("WWW-Authenticate", containsString("insufficient_scope"));
    }

    @Test
    void publishesProtectedResourceMetadata() {
        String body = given().get("/.well-known/oauth-protected-resource/mcp")
                .then().statusCode(200).extract().asString();
        JsonPath json = new JsonPath(body);
        assertEquals(RESOURCE, json.getString("resource"));
        assertTrue(json.getList("scopes_supported").contains("dicekeeper:campaigns"), body);
        // AI clients must get the public Keycloak URL, never the cluster-internal one.
        assertEquals(List.of("https://auth.dicekeeper.test/realms/dicekeeper"), json.getList("authorization_servers"));
    }

    @Test
    void createsCampaignOverMcp() {
        String bearer = token(RESOURCE, "openid email dicekeeper:campaigns");

        Response init = given().auth().oauth2(bearer)
                .contentType("application/json").accept("application/json, text/event-stream")
                .body(INITIALIZE)
                .post("/mcp");
        init.then().statusCode(200);
        String session = init.header("Mcp-Session-Id");

        given().auth().oauth2(bearer).header("Mcp-Session-Id", session)
                .contentType("application/json").accept("application/json, text/event-stream")
                .body("{\"jsonrpc\":\"2.0\",\"method\":\"notifications/initialized\"}")
                .post("/mcp")
                .then().statusCode(202);

        String tools = given().auth().oauth2(bearer).header("Mcp-Session-Id", session)
                .contentType("application/json").accept("application/json, text/event-stream")
                .body("{\"jsonrpc\":\"2.0\",\"id\":2,\"method\":\"tools/list\"}")
                .post("/mcp")
                .then().statusCode(200).extract().asString();
        assertTrue(tools.contains("create_campaign") && tools.contains("list_my_campaigns")
                && tools.contains("get_campaign"), tools);

        String result = given().auth().oauth2(bearer).header("Mcp-Session-Id", session)
                .contentType("application/json").accept("application/json, text/event-stream")
                .body("""
                        {"jsonrpc":"2.0","id":3,"method":"tools/call","params":{"name":"create_campaign",
                         "arguments":{"name":"Per KI erstellt","description":"Test","maxPlayerCount":4}}}""")
                .post("/mcp")
                .then().statusCode(200).extract().asString();
        assertTrue(result.contains("Per KI erstellt") && result.contains("https://dicekeeper.test/#/campaign/")
                && result.contains("\"isError\":false"), result);
        // No story or other empty field may be sent as null: clients reject null against the output schema.
        assertTrue(!result.contains(":null"), result);
    }
}
