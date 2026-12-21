package ai.story;

import io.quarkus.security.Authenticated;
import io.quarkus.security.identity.SecurityIdentity;
import jakarta.inject.Inject;
import jakarta.transaction.Transactional;
import jakarta.ws.rs.Consumes;
import jakarta.ws.rs.DELETE;
import jakarta.ws.rs.GET;
import jakarta.ws.rs.POST;
import jakarta.ws.rs.PUT;
import jakarta.ws.rs.Path;
import jakarta.ws.rs.PathParam;
import jakarta.ws.rs.Produces;
import jakarta.ws.rs.core.MediaType;
import jakarta.ws.rs.core.Response;
import security.SecurityIdentityService;

import java.util.Comparator;
import java.util.List;
import java.util.Locale;

/**
 * Story-Wiki einer Kampagne, nur für den DM. POST legt an oder aktualisiert eine Seite mit gleicher
 * Kategorie und gleichem Titel (Groß-/Kleinschreibung egal); so übernimmt der DM KI-Vorschläge.
 */
@Path("/api/campaign/{campaignId}/story-wiki")
@Produces(MediaType.APPLICATION_JSON)
@Authenticated
public class StoryWikiResource {

    @Inject
    SecurityIdentityService securityIdentityService;

    @Inject
    SecurityIdentity securityIdentity;

    public record PageRequest(String category, String title, String content, String source) {
    }

    @GET
    public List<StoryWikiPageDTO> list(@PathParam("campaignId") Long campaignId) {
        requireDm(campaignId);
        return pagesOf(campaignId);
    }

    @POST
    @Consumes(MediaType.APPLICATION_JSON)
    @Transactional
    public StoryWikiPageDTO upsert(@PathParam("campaignId") Long campaignId, PageRequest request) {
        requireDm(campaignId);
        Validated v = validate(request);
        StoryWikiPage page = findByTitle(campaignId, v.category(), v.title());
        if (page == null) {
            if (StoryWikiPage.count("campaignId", campaignId) >= StoryWikiPage.MAX_PAGES_PER_CAMPAIGN) {
                throw StoryAccess.error(400, "Das Story-Wiki ist voll (max. "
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

    @PUT
    @Path("{pageId}")
    @Consumes(MediaType.APPLICATION_JSON)
    @Transactional
    public StoryWikiPageDTO update(@PathParam("campaignId") Long campaignId, @PathParam("pageId") Long pageId,
                                   PageRequest request) {
        requireDm(campaignId);
        StoryWikiPage page = requirePage(campaignId, pageId);
        Validated v = validate(request);
        StoryWikiPage clash = findByTitle(campaignId, v.category(), v.title());
        if (clash != null && !clash.id.equals(page.id)) {
            throw StoryAccess.error(409, "Es gibt schon eine Seite mit diesem Titel in dieser Kategorie.");
        }
        page.category = v.category().name();
        apply(page, v);
        return StoryWikiPageDTO.of(page);
    }

    @DELETE
    @Path("{pageId}")
    @Transactional
    public Response delete(@PathParam("campaignId") Long campaignId, @PathParam("pageId") Long pageId) {
        requireDm(campaignId);
        requirePage(campaignId, pageId).delete();
        return Response.noContent().build();
    }

    /** Alle Seiten einer Kampagne, sortiert nach Kategorie-Reihenfolge und Titel. */
    static List<StoryWikiPageDTO> pagesOf(Long campaignId) {
        List<StoryWikiPage> pages = StoryWikiPage.list("campaignId", campaignId);
        return pages.stream()
                .map(StoryWikiPageDTO::of)
                .sorted(Comparator.comparingInt((StoryWikiPageDTO p) -> categoryOrder(p.category()))
                        .thenComparing(p -> p.title().toLowerCase(Locale.ROOT)))
                .toList();
    }

    private static int categoryOrder(String category) {
        StoryWikiCategory parsed = StoryWikiCategory.parse(category);
        return parsed == null ? Integer.MAX_VALUE : parsed.ordinal();
    }

    private void requireDm(Long campaignId) {
        StoryAccess.requireDmCampaign(campaignId, securityIdentityService.getCurrentPlayerId(securityIdentity));
    }

    private static StoryWikiPage requirePage(Long campaignId, Long pageId) {
        StoryWikiPage page = pageId == null ? null : StoryWikiPage.<StoryWikiPage>findById(pageId);
        if (page == null || !campaignId.equals(page.campaignId)) {
            throw StoryAccess.error(404, "Wiki-Seite nicht gefunden.");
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

    record Validated(StoryWikiCategory category, String title, String content, String source) {
    }

    static Validated validate(PageRequest request) {
        if (request == null) {
            throw StoryAccess.error(400, "Seite fehlt.");
        }
        StoryWikiCategory category = StoryWikiCategory.parse(request.category());
        if (category == null) {
            throw StoryAccess.error(400, "Unbekannte Kategorie.");
        }
        String title = request.title() == null ? "" : request.title().trim().replaceAll("\\s+", " ");
        if (title.isEmpty() || title.length() > StoryWikiPage.TITLE_MAX_LENGTH) {
            throw StoryAccess.error(400, "Der Titel braucht 1 bis " + StoryWikiPage.TITLE_MAX_LENGTH + " Zeichen.");
        }
        String content = request.content() == null ? "" : request.content().strip();
        if (content.length() > StoryWikiPage.CONTENT_MAX_LENGTH) {
            throw StoryAccess.error(400, "Der Inhalt darf höchstens " + StoryWikiPage.CONTENT_MAX_LENGTH + " Zeichen haben.");
        }
        String source = "KI".equalsIgnoreCase(request.source()) ? "KI" : "DM";
        return new Validated(category, title, content, source);
    }
}
