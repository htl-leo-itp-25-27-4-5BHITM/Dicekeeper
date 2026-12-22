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
        return token("mcp-http-user", audience, scope);
    }

    private static String token(String user, String audience, String scope) {
        return Jwt.preferredUserName(user)
                .issuer("https://server.example.com")
                .audience(audience)
                .claim("email", user + "@example.com")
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
    void publishesProtectedResourceMetadataAtRootPath() {
        String body = given().get("/.well-known/oauth-protected-resource")
                .then().statusCode(200).extract().asString();
        JsonPath json = new JsonPath(body);
        assertEquals(RESOURCE, json.getString("resource"));
        assertEquals(List.of("https://auth.dicekeeper.test/realms/dicekeeper"), json.getList("authorization_servers"));
        assertTrue(json.getList("scopes_supported").contains("dicekeeper:characters"), body);
    }

    @Test
    void allowsBrowserClientsToReadDiscoveryAndChallenge() {
        given().header("Origin", "https://chatgpt.com")
                .get("/.well-known/oauth-protected-resource/mcp")
                .then().statusCode(200)
                .header("Access-Control-Allow-Origin", "*");

        given().header("Origin", "https://chatgpt.com")
                .contentType("application/json").accept("application/json, text/event-stream")
                .body(INITIALIZE)
                .post("/mcp")
                .then().statusCode(401)
                .header("Access-Control-Allow-Origin", "*")
                .header("Access-Control-Expose-Headers", containsString("WWW-Authenticate"));

        given().header("Origin", "https://chatgpt.com")
                .header("Access-Control-Request-Method", "POST")
                .header("Access-Control-Request-Headers", "authorization, content-type")
                .options("/mcp")
                .then().statusCode(204)
                .header("Access-Control-Allow-Origin", "*")
                .header("Access-Control-Allow-Headers", containsString("Authorization"));
    }

    @Test
    void doesNotAddCorsToCookieApis() {
        Response response = given().header("Origin", "https://chatgpt.com").get("/api/auth/me");
        assertEquals(null, response.header("Access-Control-Allow-Origin"));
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
        // Clients that only read `content` (Gemini) need the JSON as text as well.
        JsonPath call = new JsonPath(result);
        assertEquals("text", call.getString("result.content[0].type"), result);
        assertTrue(call.getString("result.content[0].text").contains("Per KI erstellt"), result);
        // No story or other empty field may be sent as null: clients reject null against the output schema.
        assertTrue(!result.contains(":null"), result);
    }

    /** Opens an MCP session and returns its id. */
    private static String openSession(String bearer) {
        return openSession(bearer, INITIALIZE);
    }

    private static String openSession(String bearer, String initialize) {
        Response init = given().auth().oauth2(bearer)
                .contentType("application/json").accept("application/json, text/event-stream")
                .body(initialize)
                .post("/mcp");
        init.then().statusCode(200);
        String session = init.header("Mcp-Session-Id");
        given().auth().oauth2(bearer).header("Mcp-Session-Id", session)
                .contentType("application/json").accept("application/json, text/event-stream")
                .body("{\"jsonrpc\":\"2.0\",\"method\":\"notifications/initialized\"}")
                .post("/mcp")
                .then().statusCode(202);
        return session;
    }

    private static String callTool(String bearer, String session, String name, String arguments) {
        return given().auth().oauth2(bearer).header("Mcp-Session-Id", session)
                .contentType("application/json").accept("application/json, text/event-stream")
                .body("{\"jsonrpc\":\"2.0\",\"id\":7,\"method\":\"tools/call\",\"params\":{\"name\":\"" + name
                        + "\",\"arguments\":" + arguments + "}}")
                .post("/mcp")
                .then().statusCode(200).extract().asString();
    }

    @Test
    void playerCreatesCharacterOverMcp() {
        McpTestData.rulesData();
        Long campaignId = McpTestData.campaign("mcp-http-dm", "HTTP-Runde", true);
        String bearer = token("mcp-http-player", RESOURCE, "openid email dicekeeper:characters");
        String session = openSession(bearer);

        String options = callTool(bearer, session, "get_character_options", "{}");
        assertTrue(options.contains("\"isError\":false") && options.contains("Wizard") && !options.contains(":null"), options);

        String joined = callTool(bearer, session, "join_campaign", "{\"campaignId\":" + campaignId + "}");
        assertTrue(joined.contains("\"isError\":false") && joined.contains("NONE") && !joined.contains(":null"), joined);

        String created = callTool(bearer, session, "create_character", """
                {"campaignId":%d,"name":"Per KI","race":"Human","alignment":"True Neutral","classId":%d,
                 "strength":15,"dexterity":14,"constitution":13,"intelligence":12,"wisdom":10,"charisma":8}"""
                .formatted(campaignId, McpTestData.classId("Wizard")));
        assertTrue(created.contains("\"isError\":false") && created.contains("PENDING")
                && created.contains("Per KI") && !created.contains(":null"), created);

        // This token may not edit campaigns: campaign tools answer with an error.
        String refused = callTool(bearer, session, "list_my_campaigns", "{}");
        assertTrue(refused.contains("\"error\"") || refused.contains("\"isError\":true"), refused);
    }

    private static String request(String bearer, String session, String body) {
        return given().auth().oauth2(bearer).header("Mcp-Session-Id", session)
                .contentType("application/json").accept("application/json, text/event-stream")
                .body(body)
                .post("/mcp")
                .then().statusCode(200).extract().asString();
    }

    @Test
    void dmDrawsAMapOverMcp() {
        Long campaignId = McpTestData.campaign("mcp-http-map-dm", "Kartentest", false);
        String bearer = token("mcp-http-map-dm", RESOURCE, "openid email dicekeeper:campaigns");
        String session = openSession(bearer);

        String tools = request(bearer, session, "{\"jsonrpc\":\"2.0\",\"id\":2,\"method\":\"tools/list\"}");
        assertTrue(tools.contains("create_map") && tools.contains("baseTerrain") && tools.contains("walls"), tools);
        for (String tool : List.of("list_maps", "select_map", "delete_map", "list_map_points", "add_map_point",
                "remove_map_point", "start_campaign", "get_campaign_guide", "list_wiki_pages", "get_wiki_page",
                "save_wiki_page", "delete_wiki_page")) {
            assertTrue(tools.contains("\"name\":\"" + tool + "\""), tool);
        }
        // This client does not generate images, so it is not offered the image tool.
        assertTrue(!tools.contains("\"name\":\"add_map_image\""), tools);

        String prompts = request(bearer, session, "{\"jsonrpc\":\"2.0\",\"id\":3,\"method\":\"prompts/list\"}");
        assertTrue(prompts.contains("new_campaign"), prompts);

        String result = callTool(bearer, session, "create_map", """
                {"campaignId":%d,"title":"Krypta","width":20,"height":12,"baseTerrain":"rock",
                 "areas":[{"label":"Halle","x":1,"y":1,"width":6,"height":5,"terrain":"stone","walls":true}],
                 "features":[{"type":"door","x":6,"y":3},{"type":"monster","x":3,"y":3,"label":"Ghul"}],
                 "labels":[{"text":"Höhle","x":12,"y":8}]}""".formatted(campaignId));
        assertTrue(result.contains("\"isError\":false") && result.contains("\"mapCount\":1")
                && result.contains(".svg"), result);
        assertTrue(!result.contains(":null"), result);
    }

    @Test
    void chatGptIsOfferedTheImageToolWithAFileParameter() {
        String bearer = token("mcp-http-map-gpt", RESOURCE, "openid email dicekeeper:campaigns");
        String session = openSession(bearer, """
                {"jsonrpc":"2.0","id":1,"method":"initialize","params":{"protocolVersion":"2025-06-18",
                 "capabilities":{},"clientInfo":{"name":"openai-mcp","version":"1.0.0"}}}""");
        String tools = request(bearer, session, "{\"jsonrpc\":\"2.0\",\"id\":2,\"method\":\"tools/list\"}");
        assertTrue(tools.contains("\"name\":\"add_map_image\"") && tools.contains("openai/fileParams")
                && tools.contains("download_url"), tools);
        String imageTool = tools.substring(tools.indexOf("\"name\":\"add_map_image\""));
        imageTool = imageTool.substring(0, imageTool.indexOf("outputSchema"));
        // ChatGPT only fills file parameters whose schema requires download_url and file_id.
        assertTrue(imageTool.contains("\"required\":[\"download_url\",\"file_id\"]")
                || imageTool.contains("\"required\":[\"file_id\",\"download_url\"]"), imageTool);
    }
}
