package ai.story;

import ai.AiChatRequest;
import ai.AiChatResult;
import ai.AiModelInfo;
import ai.AiProviderException;
import ai.AiWebSearchRequest;
import ai.AiWebSearchResult;
import ai.provider.AnthropicProviderClient;
import campaign.Campaign;
import campaign.CampaignPlayer;
import io.quarkus.narayana.jta.QuarkusTransaction;
import io.quarkus.test.junit.QuarkusMock;
import io.quarkus.test.junit.QuarkusTest;
import io.quarkus.test.security.TestSecurity;
import io.restassured.http.ContentType;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import player.Player;

import java.util.List;
import java.util.Map;
import java.util.concurrent.atomic.AtomicReference;
import java.util.function.BooleanSupplier;
import java.util.function.Consumer;

import static io.restassured.RestAssured.given;
import static org.hamcrest.Matchers.hasSize;
import static org.hamcrest.Matchers.is;
import static org.hamcrest.Matchers.notNullValue;
import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertTrue;

/** Story-Wiki und Story-Generator mit einem gefälschten Anbieter (keine echten KI-Aufrufe). */
@QuarkusTest
class StoryAiResourceTest {

    static final String GOOD_KEY = "sk-ant-test-0123456789abcdefWXYZ";
    static final String DM_USER = "story-ai-dm";
    static final String OTHER_USER = "story-ai-other";

    static class FakeAnthropic extends AnthropicProviderClient {
        final AtomicReference<AiChatRequest> lastChat = new AtomicReference<>();
        final AtomicReference<AiWebSearchRequest> lastSearch = new AtomicReference<>();

        @Override
        public List<AiModelInfo> listModels(String apiKey) {
            if (!GOOD_KEY.equals(apiKey)) {
                throw new AiProviderException(AiProviderException.Category.INVALID_KEY, "401", null);
            }
            return List.of(new AiModelInfo("claude-opus-5-5", "Claude Opus 5.5"),
                    new AiModelInfo("claude-haiku-5-5", "Claude Haiku 5.5"));
        }

        @Override
        public AiChatResult streamChat(String apiKey, AiChatRequest request, Consumer<String> onDelta, BooleanSupplier cancelled) {
            lastChat.set(request);
            onDelta.accept("=== STORY ===\nDie Laternen von Morvhal.\n");
            onDelta.accept("=== WIKI | NSC | Ysolde ===\nHafenmeisterin.\n=== ENDE ===");
            return new AiChatResult("end", 100L, 20L);
        }

        @Override
        public AiWebSearchResult webSearch(String apiKey, AiWebSearchRequest request) {
            lastSearch.set(request);
            return new AiWebSearchResult("{\"urteil\":\"ORIGINAL\",\"zusammenfassung\":\"Nichts gefunden.\",\"treffer\":[]}",
                    2, List.of(new AiWebSearchResult.Source("Suche", "https://example.org")), 50L, 10L);
        }
    }

    FakeAnthropic fake;
    Long campaignId;

    @BeforeEach
    void setUp() {
        fake = new FakeAnthropic();
        QuarkusMock.installMockForType(fake, AnthropicProviderClient.class);
        campaignId = QuarkusTransaction.requiringNew().call(() -> {
            Long dmId = recreatePlayer(DM_USER);
            recreatePlayer(OTHER_USER);
            Campaign campaign = new Campaign();
            campaign.name = "Laternen";
            campaign.description = "Nebel im Hafen.";
            campaign.story = "Akt 1: Die erste Laterne erlischt.";
            campaign.playerId = dmId;
            campaign.persist();
            new CampaignPlayer(campaign.id, dmId, "DM").persist();
            return campaign.id;
        });
    }

    private static Long recreatePlayer(String user) {
        String email = "kc_" + user + "@noemail.local";
        Player existing = Player.find("email", email).firstResult();
        if (existing != null) {
            List<Campaign> campaigns = Campaign.list("playerId", existing.id);
            for (Campaign campaign : campaigns) {
                StoryWikiPage.delete("campaignId", campaign.id);
                CampaignPlayer.delete("campaignId", campaign.id);
                campaign.delete();
            }
            CampaignPlayer.delete("playerId", existing.id);
            existing.delete();
        }
        Player player = new Player();
        player.email = email;
        player.username = user;
        player.name = user;
        player.persist();
        return player.id;
    }

    private String wiki() {
        return "/api/campaign/" + campaignId + "/story-wiki";
    }

    private String storyAi() {
        return "/api/campaign/" + campaignId + "/story-ai";
    }

    private void connect() {
        String body = given().contentType(ContentType.JSON)
                .body(Map.of("provider", "anthropic", "apiKey", GOOD_KEY))
                .when().post("/api/ai/connect").then().statusCode(200)
                .body("defaultModel", is("claude-opus-5-5"))
                .extract().asString();
        assertFalse(body.contains(GOOD_KEY));
    }

    @Test
    void requiresLogin() {
        given().when().get("/api/ai/status").then().statusCode(401);
    }

    @Test
    @TestSecurity(user = OTHER_USER)
    void onlyTheDmMayUseWikiAndGenerator() {
        given().when().get(wiki()).then().statusCode(403).body("error", notNullValue());
        given().when().get(storyAi() + "/info").then().statusCode(403);
        given().when().get("/api/campaign/999999/story-wiki").then().statusCode(404);
    }

    @Test
    @TestSecurity(user = DM_USER)
    void wikiUpsertUpdateAndDelete() {
        int id = given().contentType(ContentType.JSON)
                .body(Map.of("category", "npc", "title", "  Ysolde  ", "content", "Hafenmeisterin", "source", "KI"))
                .when().post(wiki()).then().statusCode(200)
                .body("category", is("NSC")).body("title", is("Ysolde")).body("source", is("KI"))
                .extract().path("id");

        // gleicher Titel in gleicher Kategorie → dieselbe Seite wird aktualisiert
        given().contentType(ContentType.JSON)
                .body(Map.of("category", "NSC", "title", "ysolde", "content", "Schuldet der Gilde Geld"))
                .when().post(wiki()).then().statusCode(200).body("id", is(id)).body("source", is("DM"));
        given().when().get(wiki()).then().statusCode(200).body("$", hasSize(1))
                .body("[0].content", is("Schuldet der Gilde Geld"));

        given().contentType(ContentType.JSON).body(Map.of("category", "Drache", "title", "x"))
                .when().post(wiki()).then().statusCode(400);
        given().contentType(ContentType.JSON).body(Map.of("category", "ORT", "title", "x", "content", "y".repeat(4001)))
                .when().post(wiki()).then().statusCode(400);

        given().contentType(ContentType.JSON).body(Map.of("category", "ORT", "title", "Kai", "content", "Nebel"))
                .when().put(wiki() + "/" + id).then().statusCode(200).body("category", is("ORT"));
        given().when().delete(wiki() + "/" + id).then().statusCode(204);
        given().when().get(wiki()).then().body("$", hasSize(0));
    }

    @Test
    @TestSecurity(user = DM_USER)
    void generateNeedsAConnection() {
        given().contentType(ContentType.JSON)
                .body(Map.of("provider", "openai", "model", "gpt-5", "kind", "KAMPAGNE"))
                .when().post(storyAi() + "/generate").then().statusCode(400).body("error", notNullValue());
    }

    @Test
    @TestSecurity(user = DM_USER)
    void generatesWithWikiContextAndOriginalityRules() {
        connect();
        given().contentType(ContentType.JSON)
                .body(Map.of("category", "ORT", "title", "Der Graue Kai", "content", "Nebel und Kisten"))
                .when().post(wiki()).then().statusCode(200);

        String stream = given().contentType(ContentType.JSON)
                .body(Map.of("provider", "anthropic", "model", "claude-opus-5-5", "kind", "KAPITEL",
                        "wish", "Verrat am Grauen Kai", "avoid", List.of("Barovia (aus Curse of Strahd)")))
                .when().post(storyAi() + "/generate").then().statusCode(200)
                .extract().asString();
        assertTrue(stream.contains("\"type\":\"context\""), stream);
        assertTrue(stream.contains("\"wikiPages\":1"), stream);
        assertTrue(stream.contains("Morvhal"), stream);
        assertTrue(stream.contains("\"type\":\"done\""), stream);

        AiChatRequest request = fake.lastChat.get();
        String prompt = request.messages().get(0).content();
        assertTrue(prompt.contains("## [ORT] Der Graue Kai"), prompt);
        assertTrue(prompt.contains("Akt 1: Die erste Laterne erlischt."));
        assertTrue(prompt.contains("- Barovia (aus Curse of Strahd)"));
        assertTrue(request.systemPrompt().contains("ORIGINALITÄT"));
        assertTrue(request.systemPrompt().contains("GAR KEINEN Fall"));
        assertTrue(request.systemPrompt().contains("=== WIKI | <KATEGORIE> | <Titel> ==="));
    }

    @Test
    @TestSecurity(user = DM_USER)
    void checkUsesTheCheapModelAndAddsLocalHits() {
        connect();
        String stream = given().contentType(ContentType.JSON)
                .body(Map.of("provider", "anthropic", "text", "Die Gruppe erwacht in Barovia."))
                .when().post(storyAi() + "/check").then().statusCode(200)
                .extract().asString();
        assertTrue(stream.contains("\"type\":\"result\""), stream);
        assertTrue(stream.contains("\"verdict\":\"AEHNLICH\""), stream);
        assertTrue(stream.contains("Barovia"), stream);

        AiWebSearchRequest search = fake.lastSearch.get();
        assertEquals("claude-haiku-5-5", search.model());
        assertEquals(3, search.maxSearches());
        assertTrue(search.systemPrompt().contains("höchstens 3 Suchen"));
        assertTrue(search.userPrompt().contains("Barovia"));
    }

    @Test
    @TestSecurity(user = DM_USER)
    void infoListsKindsAndCheckModels() {
        given().when().get(storyAi() + "/info").then().statusCode(200)
                .body("kinds", hasSize(StoryKind.values().length))
                .body("checkModels.anthropic", is("claude-haiku-5-5"))
                .body("checkModels.openai", is("gpt-5-mini"));
    }

    @Test
    @TestSecurity(user = DM_USER)
    void deletingTheCampaignDeletesItsWiki() {
        given().contentType(ContentType.JSON)
                .body(Map.of("category", "NSC", "title", "Ysolde", "content", "x"))
                .when().post(wiki()).then().statusCode(200);
        given().when().delete("/api/campaign/" + campaignId).then().statusCode(204);
        long left = QuarkusTransaction.requiringNew().call(() -> StoryWikiPage.count("campaignId", campaignId));
        assertEquals(0L, left);
    }
}
