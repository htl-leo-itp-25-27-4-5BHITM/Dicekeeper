package mcp;

import ai.story.StoryWikiPage;
import io.quarkiverse.mcp.server.ToolCallException;
import io.quarkus.narayana.jta.QuarkusTransaction;
import io.quarkus.test.junit.QuarkusTest;
import io.quarkus.test.security.TestSecurity;
import jakarta.inject.Inject;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;

import java.util.List;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.junit.jupiter.api.Assertions.assertTrue;

/** The AI reads and writes the same story wiki as the website's story generator, only for the DM. */
@QuarkusTest
class StoryWikiMcpToolsTest {

    private static final String DM = "mcp-wiki-dm";
    private static final String PLAYER = "mcp-wiki-player";

    @Inject
    StoryWikiMcpTools tools;

    @BeforeEach
    void cleanUp() {
        QuarkusTransaction.requiringNew().run(() -> StoryWikiPage.delete("lower(title) like ?1", "test %"));
        McpTestData.deleteUsers(DM, PLAYER);
    }

    @Test
    @TestSecurity(user = DM, roles = McpScopes.CAMPAIGNS)
    void dmBuildsTheWiki() {
        long id = McpTestData.campaign(DM, "Wiki-Runde", false);

        StoryWikiMcpTools.McpWikiPage villain = tools.saveWikiPage(id, "npc", "Test Mara", "Ziel: die Mine. " + "x".repeat(200));
        assertEquals("NSC", villain.category());
        assertEquals("KI", villain.source());
        tools.saveWikiPage(id, "ORT", "Test Mine", "Alte Zwergenmine.");

        // Same category and title (any case) replaces the page.
        StoryWikiMcpTools.McpWikiPage updated = tools.saveWikiPage(id, "NSC", "test mara", "Neues Ziel.");
        assertEquals(villain.id(), updated.id());

        StoryWikiMcpTools.McpWikiIndex index = tools.listWikiPages(id);
        assertEquals(List.of("test mara", "Test Mine"), index.pages().stream().map(StoryWikiMcpTools.McpWikiEntry::title).toList());
        assertEquals("Neues Ziel.", tools.getWikiPage(id, villain.id()).content());

        long longId = tools.saveWikiPage(id, "GEHEIMNIS", "Test Wendung", "y".repeat(300)).id();
        String preview = tools.listWikiPages(id).pages().stream().filter(p -> p.id() == longId).findFirst().orElseThrow().preview();
        assertEquals(101, preview.length());

        tools.deleteWikiPage(id, longId);
        assertThrows(ToolCallException.class, () -> tools.getWikiPage(id, longId));
    }

    @Test
    @TestSecurity(user = DM, roles = McpScopes.CAMPAIGNS)
    void invalidPagesAreRefused() {
        long id = McpTestData.campaign(DM, "Wiki-Fehler", false);
        ToolCallException category = assertThrows(ToolCallException.class, () -> tools.saveWikiPage(id, "MONSTER", "Test X", "x"));
        assertTrue(category.getMessage().contains("Kategorie"), category.getMessage());
        assertThrows(ToolCallException.class, () -> tools.saveWikiPage(id, "ORT", " ", "x"));
        assertThrows(ToolCallException.class, () -> tools.saveWikiPage(id, "ORT", "Test Y", "x".repeat(4001)));
    }

    @Test
    @TestSecurity(user = PLAYER, roles = McpScopes.CAMPAIGNS)
    void playersCannotReadTheWiki() {
        long id = McpTestData.campaign(DM, "Wiki-Geheim", true);
        McpTestData.membership(id, PLAYER, "PLAYER");
        ToolCallException e = assertThrows(ToolCallException.class, () -> tools.listWikiPages(id));
        assertTrue(e.getMessage().contains("Nur der DM"), e.getMessage());
        assertThrows(ToolCallException.class, () -> tools.saveWikiPage(id, "ORT", "Test Z", "x"));
    }
}
