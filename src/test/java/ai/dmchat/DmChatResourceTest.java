package ai.dmchat;

import ai.AiChatMessage;
import campaign.Campaign;
import campaign.CampaignPlayer;
import io.quarkus.narayana.jta.QuarkusTransaction;
import io.quarkus.security.identity.SecurityIdentity;
import io.quarkus.test.junit.QuarkusMock;
import io.quarkus.test.junit.QuarkusTest;
import io.quarkus.test.security.TestSecurity;
import io.smallrye.mutiny.subscription.MultiEmitter;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import player.Player;

import java.util.List;
import java.util.Optional;

import static io.restassured.RestAssured.given;
import static org.hamcrest.Matchers.containsString;
import static org.hamcrest.Matchers.not;
import static org.junit.jupiter.api.Assertions.assertEquals;

@QuarkusTest
class DmChatResourceTest {
    private static final String DM = "dm-chat-owner";
    private static final String PLAYER = "dm-chat-player";
    private static final String REQUEST = """
            {"messages":[{"role":"user","content":"Was sehe ich?"}]}
            """;

    private Long campaignId;
    private FakeCodex codex;

    @BeforeEach
    void setUp() {
        campaignId = QuarkusTransaction.requiringNew().call(() -> {
            Player dm = player(DM);
            Player member = player(PLAYER);
            Campaign campaign = new Campaign();
            campaign.name = "Chat test";
            campaign.playerId = dm.id;
            campaign.persist();
            new CampaignPlayer(campaign.id, dm.id, "DM").persist();
            new CampaignPlayer(campaign.id, member.id, "PLAYER").persist();
            return campaign.id;
        });
        codex = new FakeCodex();
        QuarkusMock.installMockForType(codex, CodexDmChat.class);
    }

    @Test
    void needsDicekeeperLogin() {
        given().contentType("application/json").body(REQUEST).post(path()).then().statusCode(401);
    }

    @Test
    @TestSecurity(user = PLAYER)
    void rejectsPlayerEvenInTheSameCampaign() {
        given().contentType("application/json").body(REQUEST).post(path()).then().statusCode(403);
    }

    @Test
    @TestSecurity(user = DM)
    void requiresAnAuthorizedPlanGrant() {
        codex.hasGrant = false;
        given().contentType("application/json").body(REQUEST).post(path()).then()
                .statusCode(409).body("error", containsString("ChatGPT-Freigabe"));
    }

    @Test
    @TestSecurity(user = DM)
    void validatesHistoryAndStreamsOnlyTheReply() {
        given().contentType("application/json").body("{\"messages\":[]}").post(path()).then().statusCode(400);
        given().contentType("application/json").body(REQUEST).post(path()).then().statusCode(200)
                .body(containsString("\"type\":\"delta\""))
                .body(containsString("\"type\":\"done\""))
                .body(not(containsString("test-plan-grant")));
        assertEquals(campaignId, codex.campaignId);
        assertEquals(List.of(new AiChatMessage("user", "Was sehe ich?")), codex.messages);
    }

    private String path() {
        return "/api/campaign/" + campaignId + "/game/dm-chat";
    }

    private static Player player(String user) {
        String email = "kc_" + user + "@noemail.local";
        Player player = Player.find("email", email).firstResult();
        if (player == null) {
            player = new Player();
            player.email = email;
            player.username = user;
            player.name = user;
            player.persist();
        }
        return player;
    }

    static class FakeCodex extends CodexDmChat {
        boolean hasGrant = true;
        volatile long campaignId;
        volatile List<AiChatMessage> messages;

        @Override
        boolean available() {
            return true;
        }

        @Override
        Optional<String> planToken(String subject) {
            return hasGrant && DM.equals(subject) ? Optional.of("test-plan-grant") : Optional.empty();
        }

        @Override
        Optional<String> mcpToken(SecurityIdentity identity, String subject) {
            return Optional.of("test-campaign-grant");
        }

        @Override
        void stream(long campaignId, List<AiChatMessage> messages, Access access, MultiEmitter<? super Event> emitter) {
            this.campaignId = campaignId;
            this.messages = messages;
            emitter.emit(new Event("delta", "Eine Wache.")).emit(new Event("done", null)).complete();
        }
    }
}
