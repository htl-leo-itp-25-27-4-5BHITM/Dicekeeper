package ai.story;

import campaign.Campaign;
import campaign.CampaignDeletionService;
import io.quarkus.narayana.jta.QuarkusTransaction;
import io.quarkus.test.junit.QuarkusTest;
import jakarta.inject.Inject;
import org.junit.jupiter.api.Test;
import player.Player;

import java.util.HashSet;
import java.util.Set;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertNotNull;
import static org.junit.jupiter.api.Assertions.assertNull;
import static org.junit.jupiter.api.Assertions.assertTrue;

/** Demo-Kampagne für Max: Grenzen eingehalten, nichts aus bekannten Werken, nur einmal angelegt. */
@QuarkusTest
class StoryDemoDataTest {

    @Inject
    CampaignDeletionService campaignDeletionService;

    @Test
    void contentFitsTheLimitsAndIsOriginal() {
        assertTrue(StoryDemoData.STORY.length() <= Campaign.STORY_MAX_LENGTH, "Story zu lang: " + StoryDemoData.STORY.length());
        assertTrue(StoryDemoData.DESCRIPTION.length() <= 1000);
        Set<String> titles = new HashSet<>();
        for (StoryDemoData.Page page : StoryDemoData.PAGES) {
            assertTrue(page.title().length() <= StoryWikiPage.TITLE_MAX_LENGTH, page.title());
            assertTrue(page.content().length() <= StoryWikiPage.CONTENT_MAX_LENGTH, page.title());
            assertTrue(titles.add(page.category() + "|" + page.title().toLowerCase()), "doppelt: " + page.title());
            assertTrue(KnownWorks.find(page.title() + " " + page.content()).isEmpty(), page.title());
        }
        assertTrue(KnownWorks.find(StoryDemoData.STORY + StoryDemoData.DESCRIPTION).isEmpty());
    }

    @Test
    void seedsOnlyOnce() {
        Long playerId = QuarkusTransaction.requiringNew().call(() -> {
            Player player = new Player();
            player.email = "demo-seed-" + System.nanoTime() + "@noemail.local";
            player.username = "demo-seed";
            player.name = "Demo";
            player.persist();
            return player.id;
        });
        Campaign first = QuarkusTransaction.requiringNew().call(() -> StoryDemoData.seedFor(Player.findById(playerId)));
        assertNotNull(first);
        assertNull(QuarkusTransaction.requiringNew().call(() -> StoryDemoData.seedFor(Player.findById(playerId))));
        long pages = QuarkusTransaction.requiringNew().call(() -> StoryWikiPage.count("campaignId", first.id));
        assertEquals(StoryDemoData.PAGES.size(), pages);

        // Aufräumen: Die lange Demo-Story würde sonst CampaignStoryLengthTest stören (Spalte auf 1000 verkleinern).
        QuarkusTransaction.requiringNew().run(() -> {
            campaignDeletionService.deleteCampaign(Campaign.findById(first.id));
            Player.deleteById(playerId);
        });
    }
}
