package ai.story;

import org.junit.jupiter.api.Test;

import java.util.List;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertTrue;

/** Kontextaufbau nach dem LLM-Wiki-Muster: Index immer, Seiten nach Priorität im Budget. */
class StoryPromptBuilderTest {

    private static final StoryPromptBuilder.CampaignContext CAMPAIGN =
            new StoryPromptBuilder.CampaignContext("Laternen von Morvhal", "Ein Hafen im Nebel.", "Akt 1: Laternen verschwinden.");

    private static StoryWikiPageDTO page(long id, String category, String title, String content, long updatedAt) {
        return new StoryWikiPageDTO(id, category, title, content, "DM", updatedAt);
    }

    @Test
    void containsTaskCampaignAndWikiIndex() {
        List<StoryWikiPageDTO> pages = List.of(
                page(1, "NSC", "Hafenmeisterin Ysolde", "Schuldet der Gilde Geld.", 1),
                page(2, "ORT", "Der Graue Kai", "Nebel, Kisten, Möwen.", 2));
        StoryPromptBuilder.Prompt prompt = StoryPromptBuilder.build(CAMPAIGN, pages,
                new StoryPromptBuilder.Task(StoryKind.KAPITEL, "Ein Verrat am Kai", List.of()), 60000);

        String text = prompt.text();
        assertTrue(text.contains("Art: KAPITEL"));
        assertTrue(text.contains("höchstens 1500 Zeichen"));
        assertTrue(text.contains("angehängt"));
        assertTrue(text.contains("Ein Verrat am Kai"));
        assertTrue(text.contains("Akt 1: Laternen verschwinden."));
        assertTrue(text.contains("# Story-Wiki: Index (2 Seiten)"));
        assertTrue(text.contains("## [NSC] Hafenmeisterin Ysolde"));
        assertEquals(2, prompt.wikiPages());
        assertEquals(2, prompt.wikiPagesInFull());
    }

    @Test
    void keepsIndexButSkipsPagesThatDoNotFit() {
        List<StoryWikiPageDTO> pages = List.of(
                page(1, "SONSTIGES", "Wetter", "x".repeat(3000), 1),
                page(2, "HANDLUNG", "Akt 1", "y".repeat(3000), 1));
        StoryPromptBuilder.Prompt prompt = StoryPromptBuilder.build(CAMPAIGN, pages,
                new StoryPromptBuilder.Task(StoryKind.KAMPAGNE, "", null), 5000);

        assertEquals(1, prompt.wikiPagesInFull());
        assertTrue(prompt.text().contains("- [SONSTIGES] Wetter"));
        assertTrue(prompt.text().contains("## [HANDLUNG] Akt 1"), "Handlung hat Vorrang vor Sonstigem");
        assertFalse(prompt.text().contains("## [SONSTIGES] Wetter"));
        assertTrue(prompt.text().contains("1 Seite nur im Index"));
    }

    @Test
    void pagesNamedInTheWishComeFirst() {
        List<StoryWikiPageDTO> pages = List.of(
                page(1, "HANDLUNG", "Akt 1", "a", 5),
                page(2, "ORT", "Leuchtturm", "b", 1));
        List<StoryWikiPageDTO> ordered = StoryPromptBuilder.prioritize(pages, "Was passiert am Leuchtturm?");
        assertEquals("Leuchtturm", ordered.get(0).title());
    }

    @Test
    void avoidListIsCleanedAndLimited() {
        List<String> raw = new java.util.ArrayList<>(List.of("  Barovia  ", "Barovia", ""));
        for (int i = 0; i < 20; i++) {
            raw.add("Name " + i);
        }
        List<String> clean = StoryPromptBuilder.cleanAvoid(raw);
        assertEquals("Barovia", clean.get(0));
        assertEquals(StoryPromptBuilder.MAX_AVOID_ITEMS, clean.size());

        String text = StoryPromptBuilder.build(CAMPAIGN, List.of(),
                new StoryPromptBuilder.Task(StoryKind.NSC, "", List.of("Barovia (aus Curse of Strahd)")), 60000).text();
        assertTrue(text.contains("- Barovia (aus Curse of Strahd)"));
        assertTrue(text.contains("Das Wiki ist noch leer"));
    }
}
