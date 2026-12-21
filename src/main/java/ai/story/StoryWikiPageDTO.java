package ai.story;

/**
 * Story-Wiki-Seite für API und Prompt-Aufbau.
 */
public record StoryWikiPageDTO(Long id, String category, String title, String content, String source, Long updatedAt) {

    public static StoryWikiPageDTO of(StoryWikiPage page) {
        return new StoryWikiPageDTO(page.id, page.category, page.title, page.content, page.source, page.updatedAt);
    }
}
