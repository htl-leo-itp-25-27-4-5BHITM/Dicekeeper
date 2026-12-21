package ai.story;

import io.quarkus.hibernate.orm.panache.PanacheEntity;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.Index;
import jakarta.persistence.Table;

/**
 * Eine Seite im Story-Wiki einer Kampagne (LLM-Wiki-Muster): kurze, kanonische Notiz zu Handlung, NSC,
 * Ort, Fraktion, Geheimnis oder Gegenstand. Der Story-Generator liest das Wiki als Kontext und schlägt
 * neue oder geänderte Seiten vor; gespeichert wird nur, was der DM übernimmt. Nur für den DM sichtbar.
 */
@Entity
@Table(name = "story_wiki_page", indexes = @Index(name = "idx_story_wiki_campaign", columnList = "campaign_id"))
public class StoryWikiPage extends PanacheEntity {

    public static final int TITLE_MAX_LENGTH = 120;
    public static final int CONTENT_MAX_LENGTH = 4000;
    public static final int MAX_PAGES_PER_CAMPAIGN = 200;

    @Column(name = "campaign_id", nullable = false)
    public Long campaignId;

    /** Name aus {@link StoryWikiCategory}. */
    @Column(name = "category", nullable = false, length = 20)
    public String category;

    @Column(name = "title", nullable = false, length = TITLE_MAX_LENGTH)
    public String title;

    @Column(name = "content", length = CONTENT_MAX_LENGTH)
    public String content;

    /** "DM" (selbst geschrieben) oder "KI" (aus einem übernommenen KI-Vorschlag). */
    @Column(name = "source", length = 10)
    public String source;

    @Column(name = "updated_at")
    public Long updatedAt;
}
