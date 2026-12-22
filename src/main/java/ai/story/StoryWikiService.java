package ai.story;

import campaign.Campaign;
import campaign.CampaignActionException;
import campaign.CampaignPlayer;
import jakarta.enterprise.context.ApplicationScoped;
import jakarta.transaction.Transactional;

import java.util.Comparator;
import java.util.List;
import java.util.Locale;

/**
 * Story-Wiki-Logik für REST-API und MCP-Server, damit beide dieselben Regeln anwenden: nur der DM,
 * Upsert über Kategorie + Titel (Groß/klein egal), höchstens {@link StoryWikiPage#MAX_PAGES_PER_CAMPAIGN} Seiten.
 * Fehler kommen als {@link CampaignActionException} mit deutscher Meldung.
 */
@ApplicationScoped
public class StoryWikiService {

    public record PageInput(String category, String title, String content, String source) {
    }

    /** Wirft, wenn die Kampagne fehlt oder der Spieler dort nicht DM ist. */
    public Campaign requireDm(Long campaignId, Long playerId) {
        Campaign campaign = campaignId == null ? null : Campaign.<Campaign>findById(campaignId);
        if (campaign == null) {
            throw CampaignActionException.notFound("Kampagne nicht gefunden.");
        }
        CampaignPlayer cp = CampaignPlayer.find("campaignId = ?1 and playerId = ?2", campaignId, playerId)
                .firstResult();
        if (cp == null || !"DM".equals(cp.role)) {
            throw CampaignActionException.forbidden("Nur der DM dieser Kampagne darf das.");
        }
        return campaign;
    }

    /** Alle Seiten, sortiert nach Kategorie-Reihenfolge und Titel. */
    @Transactional
    public List<StoryWikiPageDTO> list(Long campaignId, Long playerId) {
        requireDm(campaignId, playerId);
        List<StoryWikiPage> pages = StoryWikiPage.list("campaignId", campaignId);
        return pages.stream()
                .map(StoryWikiPageDTO::of)
                .sorted(Comparator.comparingInt((StoryWikiPageDTO p) -> categoryOrder(p.category()))
                        .thenComparing(p -> p.title().toLowerCase(Locale.ROOT)))
                .toList();
    }

    @Transactional
    public StoryWikiPageDTO get(Long campaignId, Long playerId, Long pageId) {
        requireDm(campaignId, playerId);
        return StoryWikiPageDTO.of(requirePage(campaignId, pageId));
    }

    /** Legt eine Seite an oder aktualisiert die mit gleicher Kategorie und gleichem Titel. */
    @Transactional
    public StoryWikiPageDTO upsert(Long campaignId, Long playerId, PageInput input) {
        requireDm(campaignId, playerId);
        Validated v = validate(input);
        StoryWikiPage page = findByTitle(campaignId, v.category(), v.title());
        if (page == null) {
            if (StoryWikiPage.count("campaignId", campaignId) >= StoryWikiPage.MAX_PAGES_PER_CAMPAIGN) {
                throw CampaignActionException.invalid("Das Story-Wiki ist voll (max. "
                        + StoryWikiPage.MAX_PAGES_PER_CAMPAIGN + " Seiten).");
            }
            page = new StoryWikiPage();
            page.campaignId = campaignId;
            page.category = v.category().name();
        }
        apply(page, v);
        page.persist();
        return StoryWikiPageDTO.of(page);
    }

    @Transactional
    public StoryWikiPageDTO update(Long campaignId, Long playerId, Long pageId, PageInput input) {
        requireDm(campaignId, playerId);
        StoryWikiPage page = requirePage(campaignId, pageId);
        Validated v = validate(input);
        StoryWikiPage clash = findByTitle(campaignId, v.category(), v.title());
        if (clash != null && !clash.id.equals(page.id)) {
            throw CampaignActionException.conflict("Es gibt schon eine Seite mit diesem Titel in dieser Kategorie.");
        }
        page.category = v.category().name();
        apply(page, v);
        return StoryWikiPageDTO.of(page);
    }

    @Transactional
    public StoryWikiPageDTO delete(Long campaignId, Long playerId, Long pageId) {
        requireDm(campaignId, playerId);
        StoryWikiPage page = requirePage(campaignId, pageId);
        StoryWikiPageDTO dto = StoryWikiPageDTO.of(page);
        page.delete();
        return dto;
    }

    private static int categoryOrder(String category) {
        StoryWikiCategory parsed = StoryWikiCategory.parse(category);
        return parsed == null ? Integer.MAX_VALUE : parsed.ordinal();
    }

    private static StoryWikiPage requirePage(Long campaignId, Long pageId) {
        StoryWikiPage page = pageId == null ? null : StoryWikiPage.<StoryWikiPage>findById(pageId);
        if (page == null || !campaignId.equals(page.campaignId)) {
            throw CampaignActionException.notFound("Wiki-Seite nicht gefunden.");
        }
        return page;
    }

    private static StoryWikiPage findByTitle(Long campaignId, StoryWikiCategory category, String title) {
        return StoryWikiPage.<StoryWikiPage>find("campaignId = ?1 and category = ?2 and lower(title) = ?3",
                campaignId, category.name(), title.toLowerCase(Locale.ROOT)).firstResult();
    }

    private static void apply(StoryWikiPage page, Validated v) {
        page.title = v.title();
        page.content = v.content();
        page.source = v.source();
        page.updatedAt = System.currentTimeMillis();
    }

    private record Validated(StoryWikiCategory category, String title, String content, String source) {
    }

    private static Validated validate(PageInput input) {
        if (input == null) {
            throw CampaignActionException.invalid("Seite fehlt.");
        }
        StoryWikiCategory category = StoryWikiCategory.parse(input.category());
        if (category == null) {
            throw CampaignActionException.invalid("Unbekannte Kategorie.");
        }
        String title = input.title() == null ? "" : input.title().trim().replaceAll("\\s+", " ");
        if (title.isEmpty() || title.length() > StoryWikiPage.TITLE_MAX_LENGTH) {
            throw CampaignActionException.invalid("Der Titel braucht 1 bis " + StoryWikiPage.TITLE_MAX_LENGTH + " Zeichen.");
        }
        String content = input.content() == null ? "" : input.content().strip();
        if (content.length() > StoryWikiPage.CONTENT_MAX_LENGTH) {
            throw CampaignActionException.invalid("Der Inhalt darf höchstens " + StoryWikiPage.CONTENT_MAX_LENGTH + " Zeichen haben.");
        }
        String source = "KI".equalsIgnoreCase(input.source()) ? "KI" : "DM";
        return new Validated(category, title, content, source);
    }
}
