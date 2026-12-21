package mcp;

import campaign.CampaignPlayer;
import character.CharacterCreationService;
import character.CharacterCreationService.CharacterDraft;
import io.quarkiverse.mcp.server.ToolCallException;
import io.quarkus.security.ForbiddenException;
import io.quarkus.test.junit.QuarkusTest;
import io.quarkus.test.security.TestSecurity;
import jakarta.inject.Inject;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;

import java.util.Map;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertNull;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.junit.jupiter.api.Assertions.assertTrue;

/**
 * Players build their character with the AI and it goes through the same DM review as the web wizard;
 * DMs review it through the AI. Every rule of the wizard (point buy, races, one character per campaign)
 * also holds here.
 */
@QuarkusTest
class CharacterMcpToolsTest {

    private static final String DM = "mcp-char-dm";
    private static final String PLAYER = "mcp-char-player";
    private static final String STRANGER = "mcp-char-stranger";

    @Inject
    CharacterMcpTools tools;

    @Inject
    CharacterCreationService characterService;

    @BeforeEach
    void setUp() {
        McpTestData.deleteUsers(DM, PLAYER, STRANGER);
        McpTestData.rulesData();
    }

    /** Standard array-like point buy: 15,14,13,12,10,8 costs exactly 27 points. */
    private CharacterMcpTools.McpMyCharacter createValid(Long campaignId) {
        return tools.createCharacter(campaignId, "Elara", "elf", "Chaotic Good",
                McpTestData.classId("Wizard"), McpTestData.backgroundId(), "Bibliothekarin aus Candlekeep.",
                8, 14, 13, 15, 12, 10);
    }

    @Test
    @TestSecurity(user = PLAYER, roles = McpScopes.CHARACTERS)
    void playerJoinsAndSubmitsCharacterToDm() {
        Long campaignId = McpTestData.campaign(DM, "Offene Runde", true);

        assertTrue(tools.listJoinableCampaigns().campaigns().stream().anyMatch(c -> c.id().equals(campaignId)));
        assertTrue(tools.getCharacterOptions().races().contains("Elf"));
        assertEquals(27, tools.getCharacterOptions().pointBuy().budget());

        CharacterMcpTools.McpMyCharacter joined = tools.joinCampaign(campaignId);
        assertEquals("NONE", joined.status());
        assertNull(joined.character());

        CharacterMcpTools.McpMyCharacter created = createValid(campaignId);
        assertEquals("PENDING", created.status());
        assertEquals("Elara", created.character().name());
        assertEquals("Elf", created.character().race()); // normalized to the wizard's spelling
        assertEquals("Wizard", created.character().className());
        assertEquals(Integer.valueOf(1), created.character().level());
        assertEquals(Integer.valueOf(15), created.character().abilityScores().get("Intelligence"));
        assertEquals(1, McpTestData.notifications(DM, "CHARACTER_SUBMITTED"));

        // One character per campaign: a second one is refused while the first waits for the DM.
        ToolCallException duplicate = assertThrows(ToolCallException.class, () -> createValid(campaignId));
        assertTrue(duplicate.getMessage().contains("already waiting"), duplicate.getMessage());
        assertEquals("PENDING", tools.getMyCharacter(campaignId).status());
    }

    @Test
    @TestSecurity(user = PLAYER, roles = McpScopes.CHARACTERS)
    void wizardRulesAreEnforced() {
        Long campaignId = McpTestData.campaign(DM, "Regeln", true);
        McpTestData.membership(campaignId, PLAYER, "PLAYER");
        Long wizard = McpTestData.classId("Wizard");

        ToolCallException overBudget = assertThrows(ToolCallException.class, () -> tools.createCharacter(
                campaignId, "Gierig", "Human", "True Neutral", wizard, null, null, 15, 15, 15, 15, 8, 8));
        assertTrue(overBudget.getMessage().contains("36 points"), overBudget.getMessage());
        assertThrows(ToolCallException.class, () -> tools.createCharacter(
                campaignId, "Riese", "Human", "True Neutral", wizard, null, null, 18, 8, 8, 8, 8, 8));
        assertThrows(ToolCallException.class, () -> tools.createCharacter(
                campaignId, "Ork", "Orc", "True Neutral", wizard, null, null, 8, 8, 8, 8, 8, 8));
        assertThrows(ToolCallException.class, () -> tools.createCharacter(
                campaignId, "Klassenlos", "Human", "True Neutral", 999_999L, null, null, 8, 8, 8, 8, 8, 8));

        // Nothing was saved by the refused calls.
        assertEquals("NONE", tools.getMyCharacter(campaignId).status());
    }

    @Test
    @TestSecurity(user = STRANGER, roles = McpScopes.CHARACTERS)
    void onlyMembersOfPublicCampaignsCanBuildCharacters() {
        Long privateCampaign = McpTestData.campaign(DM, "Privat", false);
        assertThrows(ToolCallException.class, () -> tools.joinCampaign(privateCampaign));
        assertThrows(ToolCallException.class, () -> createValid(privateCampaign));
        assertThrows(ToolCallException.class, () -> tools.getMyCharacter(privateCampaign));
        assertThrows(ToolCallException.class, () -> tools.listPendingCharacters(privateCampaign));
    }

    @Test
    @TestSecurity(user = DM, roles = McpScopes.CHARACTERS)
    void dmReviewsSubmittedCharacters() {
        Long campaignId = McpTestData.campaign(DM, "Review", true);
        McpTestData.membership(campaignId, PLAYER, "PLAYER");
        Long playerId = McpTestData.player(PLAYER);
        String backstory = "Brom learned his trade as a smith before setting out to explore the mountains. ".repeat(5);
        CampaignPlayer submitted = characterService.createAndSubmit(campaignId, playerId, new CharacterDraft(
                "Brom", "Dwarf", "Lawful Good", McpTestData.classId("Barbarian"), null, backstory,
                Map.of("STR", 15, "DEX", 12, "CON", 15, "INT", 8, "WIS", 10, "CHA", 8)));

        CharacterMcpTools.McpPendingList pending = tools.listPendingCharacters(campaignId);
        assertEquals(1, pending.characters().size());
        CharacterMcpTools.McpPending entry = pending.characters().get(0);
        assertEquals(submitted.id, entry.membershipId());
        assertEquals(PLAYER, entry.playerName());
        assertEquals("Barbarian", entry.character().className());
        assertEquals(backstory.trim(), entry.character().backstory());
        assertEquals(Integer.valueOf(15), entry.character().abilityScores().get("Strength"));

        assertThrows(ToolCallException.class, () -> tools.rejectCharacter(campaignId, submitted.id, " "));
        CharacterMcpTools.McpReviewResult rejected =
                tools.rejectCharacter(campaignId, submitted.id, "Bitte einen Hintergrund wählen.");
        assertEquals("REJECTED", rejected.status());
        assertEquals(1, McpTestData.notifications(PLAYER, "CHARACTER_REJECTED"));
        assertTrue(tools.listPendingCharacters(campaignId).characters().isEmpty());

        // Approving needs a pending character.
        assertThrows(ToolCallException.class, () -> tools.approveCharacter(campaignId, submitted.id));
    }

    @Test
    @TestSecurity(user = PLAYER, roles = McpScopes.CHARACTERS)
    void playerFixesRejectedCharacterAndItIsResubmitted() {
        Long campaignId = McpTestData.campaign(DM, "Nachbessern", true);
        McpTestData.membership(campaignId, PLAYER, "PLAYER");
        createValid(campaignId);
        CampaignPlayer cp = McpTestData.membershipOf(campaignId, PLAYER);
        io.quarkus.narayana.jta.QuarkusTransaction.requiringNew().run(() -> {
            CampaignPlayer managed = CampaignPlayer.findById(cp.id);
            managed.characterStatus = "REJECTED";
            managed.dmNotes = "Zu wenig Konstitution";
        });

        CharacterMcpTools.McpMyCharacter mine = tools.getMyCharacter(campaignId);
        assertEquals("REJECTED", mine.status());
        assertEquals("Zu wenig Konstitution", mine.dmNotes());

        assertThrows(ToolCallException.class, () -> tools.updateMyCharacter(
                campaignId, null, null, null, null, null, null, 8, 14, null, null, null, null));

        CharacterMcpTools.McpMyCharacter fixed = tools.updateMyCharacter(
                campaignId, null, null, null, null, null, null, 8, 13, 15, 14, 12, 10);
        assertEquals("PENDING", fixed.status());
        assertEquals(Integer.valueOf(15), fixed.character().abilityScores().get("Constitution"));
        assertEquals("Elara", fixed.character().name());
        assertEquals(2, McpTestData.notifications(DM, "CHARACTER_SUBMITTED")); // submitted, then resubmitted
    }

    @Test
    @TestSecurity(user = PLAYER, roles = McpScopes.CAMPAIGNS)
    void characterToolsNeedTheCharactersScope() {
        Long campaignId = McpTestData.campaign(DM, "Scope", true);
        assertThrows(ForbiddenException.class, () -> tools.joinCampaign(campaignId));
        assertThrows(ForbiddenException.class, () -> tools.getCharacterOptions());
    }
}
