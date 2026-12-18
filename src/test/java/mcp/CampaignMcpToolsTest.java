package mcp;

import campaign.Campaign;
import campaign.CampaignPlayer;
import io.quarkiverse.mcp.server.ToolCallException;
import io.quarkus.narayana.jta.QuarkusTransaction;
import io.quarkus.test.junit.QuarkusTest;
import io.quarkus.test.security.TestSecurity;
import jakarta.inject.Inject;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import player.Player;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertNotNull;
import static org.junit.jupiter.api.Assertions.assertNull;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.junit.jupiter.api.Assertions.assertTrue;

/** The MCP campaign tools act only for the signed-in user and apply the same rules as the REST API. */
@QuarkusTest
class CampaignMcpToolsTest {

    private static final String USER = "mcp-tools-dm";
    private static final String OTHER_USER = "mcp-tools-other";

    @Inject
    CampaignMcpTools tools;

    @BeforeEach
    void cleanUp() {
        McpTestData.deleteUsers(USER, OTHER_USER);
    }

    @Test
    @TestSecurity(user = USER, roles = McpScopes.CAMPAIGNS)
    void createCampaignMakesUserTheDm() {
        CampaignMcpTools.McpCampaign created = tools.createCampaign(
                "  Der Fluch von Eisenfels ", "Ein Dorf in Not.", "Der Bürgermeister ist der Lich.", 5, null);

        assertNotNull(created.id());
        assertEquals("Der Fluch von Eisenfels", created.name());
        assertEquals("DM", created.role());
        assertEquals("Der Bürgermeister ist der Lich.", created.story());
        assertEquals(false, created.isPublic());
        assertTrue(created.url().endsWith("/#/campaign/" + created.id()), created.url());

        CampaignMcpTools.McpCampaign loaded = tools.getCampaign(created.id());
        assertEquals("Der Bürgermeister ist der Lich.", loaded.story());

        assertTrue(tools.listMyCampaigns().campaigns().stream()
                .anyMatch(c -> c.id().equals(created.id()) && "DM".equals(c.role())));
        // The list stays short: stories are only returned by get_campaign.
        assertTrue(tools.listMyCampaigns().campaigns().stream().allMatch(c -> c.story() == null));
    }

    @Test
    @TestSecurity(user = USER, roles = McpScopes.CAMPAIGNS)
    void createCampaignRejectsInvalidInput() {
        assertThrows(ToolCallException.class, () -> tools.createCampaign(" ", null, null, null, null));
        assertThrows(ToolCallException.class, () -> tools.createCampaign("Name", null, null, 0, null));
        assertThrows(ToolCallException.class,
                () -> tools.createCampaign("Name", null, "s".repeat(Campaign.STORY_MAX_LENGTH + 1), null, null));
        assertThrows(ToolCallException.class,
                () -> tools.createCampaign("Name", "d".repeat(1001), null, null, null));
    }

    @Test
    @TestSecurity(user = OTHER_USER, roles = McpScopes.CAMPAIGNS)
    void otherUsersCampaignsAreHidden() {
        Long foreignId = QuarkusTransaction.requiringNew().call(() -> {
            Player owner = new Player();
            owner.email = "kc_" + USER + "@noemail.local";
            owner.username = USER;
            owner.name = USER;
            owner.persist();
            Campaign campaign = new Campaign();
            campaign.name = "Geheim";
            campaign.story = "secret";
            campaign.playerId = owner.id;
            campaign.persist();
            new CampaignPlayer(campaign.id, owner.id, "DM").persist();
            return campaign.id;
        });

        ToolCallException error = assertThrows(ToolCallException.class, () -> tools.getCampaign(foreignId));
        assertEquals("Campaign " + foreignId + " not found", error.getMessage());
        assertTrue(tools.listMyCampaigns().campaigns().isEmpty());
    }

    @Test
    @TestSecurity(user = OTHER_USER, roles = McpScopes.CAMPAIGNS)
    void playersDoNotSeeTheStory() {
        Long campaignId = QuarkusTransaction.requiringNew().call(() -> {
            Player owner = new Player();
            owner.email = "kc_" + USER + "@noemail.local";
            owner.username = USER;
            owner.name = USER;
            owner.persist();
            Campaign campaign = new Campaign();
            campaign.name = "Offen";
            campaign.story = "secret";
            campaign.playerId = owner.id;
            campaign.persist();
            new CampaignPlayer(campaign.id, owner.id, "DM").persist();
            return campaign.id;
        });
        tools.listMyCampaigns(); // creates the current player
        QuarkusTransaction.requiringNew().run(() -> {
            Player me = Player.find("email", "kc_" + OTHER_USER + "@noemail.local").firstResult();
            new CampaignPlayer(campaignId, me.id, "PLAYER").persist();
        });

        CampaignMcpTools.McpCampaign seen = tools.getCampaign(campaignId);
        assertEquals("PLAYER", seen.role());
        assertNull(seen.story());
    }

    @Test
    @TestSecurity(user = USER, roles = McpScopes.CAMPAIGNS)
    void dmEditsCampaignAndExtendsStory() {
        CampaignMcpTools.McpCampaign created = tools.createCampaign("Alt", "Teaser", "Kapitel 1", 4, null);

        CampaignMcpTools.McpCampaign updated =
                tools.updateCampaign(created.id(), "Neu", null, null, null, true);
        assertEquals("Neu", updated.name());
        assertEquals("Teaser", updated.description()); // untouched fields stay
        assertEquals(Integer.valueOf(4), updated.maxPlayerCount());
        assertTrue(updated.isPublic());

        CampaignMcpTools.McpCampaign extended = tools.appendToStory(created.id(), "## NPC: Mara");
        assertEquals("Kapitel 1\n\n## NPC: Mara", extended.story());

        assertThrows(ToolCallException.class, () -> tools.updateCampaign(created.id(), null, null, null, 0, null));
        assertThrows(ToolCallException.class,
                () -> tools.appendToStory(created.id(), "x".repeat(Campaign.STORY_MAX_LENGTH)));
        assertEquals("Kapitel 1\n\n## NPC: Mara", tools.getCampaign(created.id()).story());
    }

    @Test
    @TestSecurity(user = OTHER_USER, roles = McpScopes.CAMPAIGNS)
    void onlyTheDmEditsAndMembersSeeEachOther() {
        Long campaignId = McpTestData.campaign(USER, "Fremd", true);
        McpTestData.membership(campaignId, OTHER_USER, "PLAYER");

        assertThrows(ToolCallException.class, () -> tools.updateCampaign(campaignId, "Gekapert", null, null, null, null));
        assertThrows(ToolCallException.class, () -> tools.appendToStory(campaignId, "Hack"));

        var members = tools.listCampaignMembers(campaignId).members();
        assertEquals(2, members.size());
        assertTrue(members.stream().anyMatch(m -> "DM".equals(m.role()) && USER.equals(m.playerName())));
        assertTrue(members.stream().anyMatch(m -> "PLAYER".equals(m.role()) && "NONE".equals(m.characterStatus())));
    }

    @Test
    @TestSecurity(user = OTHER_USER, roles = McpScopes.CHARACTERS)
    void campaignToolsNeedTheCampaignsScope() {
        assertThrows(io.quarkus.security.ForbiddenException.class, () -> tools.listMyCampaigns());
    }
}
