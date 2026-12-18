package campaign;

import io.quarkus.narayana.jta.QuarkusTransaction;
import io.quarkus.test.junit.QuarkusTest;
import io.quarkus.test.security.TestSecurity;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import player.Player;

import java.util.Map;

import static io.restassured.RestAssured.given;
import static org.hamcrest.Matchers.equalTo;

/** The REST endpoints keep their behaviour now that they share CampaignService and CharacterReviewService. */
@QuarkusTest
class CampaignReviewRestTest {

    private static final String DM = "rest-review-dm";
    private static final String PLAYER = "rest-review-player";

    private Long campaignId;
    private Long playerId;

    @BeforeEach
    void setUp() {
        QuarkusTransaction.requiringNew().run(() -> {
            for (String user : new String[]{DM, PLAYER}) {
                Player p = Player.find("email", "kc_" + user + "@noemail.local").firstResult();
                if (p != null) {
                    for (Campaign c : Campaign.<Campaign>list("playerId", p.id)) {
                        CampaignPlayer.delete("campaignId", c.id);
                        c.delete();
                    }
                    CampaignPlayer.delete("playerId", p.id);
                    notification.Notification.delete("playerId", p.id);
                    p.delete();
                }
            }
        });
        Long[] ids = QuarkusTransaction.requiringNew().call(() -> {
            Player dm = player(DM);
            Player pl = player(PLAYER);
            Campaign c = new Campaign();
            c.name = "REST";
            c.isPublic = true;
            c.playerId = dm.id;
            c.persist();
            new CampaignPlayer(c.id, dm.id, "DM").persist();
            CampaignPlayer cp = new CampaignPlayer(c.id, pl.id, "PLAYER");
            cp.persist();
            character.Character ch = new character.Character();
            ch.name = "Rest-Held";
            ch.persist();
            cp.characterId = ch.id;
            cp.characterStatus = "REJECTED";
            return new Long[]{c.id, pl.id};
        });
        campaignId = ids[0];
        playerId = ids[1];
    }

    private static Player player(String user) {
        Player p = new Player();
        p.email = "kc_" + user + "@noemail.local";
        p.username = user;
        p.name = user;
        p.persist();
        return p;
    }

    @Test
    @TestSecurity(user = PLAYER)
    void playerCannotEditCampaignButCanResubmitOwnCharacter() {
        given().contentType("application/json").body(Map.of("name", "Gekapert"))
                .patch("/api/campaign/" + campaignId)
                .then().statusCode(403);

        given().post("/api/campaign-player/" + campaignId + "/" + playerId + "/resubmit-character")
                .then().statusCode(200)
                .body("characterStatus", equalTo("PENDING"));
    }

    @Test
    @TestSecurity(user = DM)
    void dmEditsCampaignAndCannotResubmitForThePlayer() {
        given().contentType("application/json").body(Map.of("name", "Umbenannt", "maxPlayerCount", 3))
                .patch("/api/campaign/" + campaignId)
                .then().statusCode(200)
                .body("name", equalTo("Umbenannt"))
                .body("maxPlayerCount", equalTo(3));
        given().contentType("application/json").body(Map.of("maxPlayerCount", 0))
                .patch("/api/campaign/" + campaignId)
                .then().statusCode(400);

        // Resubmitting someone else's character was possible before; it is refused now.
        given().post("/api/campaign-player/" + campaignId + "/" + playerId + "/resubmit-character")
                .then().statusCode(403);
    }
}
