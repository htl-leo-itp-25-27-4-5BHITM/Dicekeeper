package mcp;

import org.junit.jupiter.api.Test;

import java.io.IOException;
import java.io.InputStream;
import java.nio.charset.StandardCharsets;

import static org.junit.jupiter.api.Assertions.assertNotNull;
import static org.junit.jupiter.api.Assertions.assertTrue;

/** The MCP guide asks the same questions with the same rules as the website's copy prompt. */
class CampaignCreationGuideTest {

    private static String copyPrompt() throws IOException {
        try (InputStream in = CampaignCreationGuideTest.class.getResourceAsStream(
                "/META-INF/resources/app/services/campaignAiPrompt.js")) {
            assertNotNull(in, "campaignAiPrompt.js not on the classpath");
            return new String(in.readAllBytes(), StandardCharsets.UTF_8).replace("\\'", "'");
        }
    }

    @Test
    void questionsAndRulesMatchTheWebsitePrompt() throws IOException {
        String js = copyPrompt();
        for (String line : CampaignCreationGuide.SHARED_STEPS) {
            if (!line.isEmpty()) {
                assertTrue(js.contains("'" + line + "'"),
                        "Line differs from campaignAiPrompt.js, update CampaignCreationGuide: " + line);
            }
        }
        assertTrue(CampaignCreationGuide.SHARED_STEPS.stream().anyMatch(l -> l.startsWith("8. ")), "all eight questions");
        assertTrue(CampaignCreationGuide.SHARED_STEPS.stream().anyMatch(l -> l.contains("Originalität ist Pflicht")));
    }

    @Test
    void guideUsesTheDicekeeperToolsAndTheIdea() {
        String text = CampaignCreationGuide.text("Untote in einer Zwergenmine");
        for (String tool : new String[] {"create_campaign", "save_wiki_page", "create_map", "list_wiki_pages"}) {
            assertTrue(text.contains(tool), tool);
        }
        assertTrue(text.contains("Untote in einer Zwergenmine"));
        assertTrue(text.endsWith("stell mir die erste Frage."));
        assertTrue(!CampaignCreationGuide.text(null).contains("Was schon feststeht"));
    }
}
