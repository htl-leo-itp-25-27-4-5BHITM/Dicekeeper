package ai.story;

import campaign.CampaignActionException;
import io.quarkus.security.Authenticated;
import io.quarkus.security.identity.SecurityIdentity;
import jakarta.inject.Inject;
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

    @Inject
    StoryWikiService wiki;

    public record PageRequest(String category, String title, String content, String source) {
        StoryWikiService.PageInput input() {
            return new StoryWikiService.PageInput(category, title, content, source);
        }
    }

    @GET
    public List<StoryWikiPageDTO> list(@PathParam("campaignId") Long campaignId) {
        return call(() -> wiki.list(campaignId, playerId()));
    }

    @POST
    @Consumes(MediaType.APPLICATION_JSON)
    public StoryWikiPageDTO upsert(@PathParam("campaignId") Long campaignId, PageRequest request) {
        return call(() -> wiki.upsert(campaignId, playerId(), request == null ? null : request.input()));
    }

    @PUT
    @Path("{pageId}")
    @Consumes(MediaType.APPLICATION_JSON)
    public StoryWikiPageDTO update(@PathParam("campaignId") Long campaignId, @PathParam("pageId") Long pageId,
                                   PageRequest request) {
        return call(() -> wiki.update(campaignId, playerId(), pageId, request == null ? null : request.input()));
    }

    @DELETE
    @Path("{pageId}")
    public Response delete(@PathParam("campaignId") Long campaignId, @PathParam("pageId") Long pageId) {
        call(() -> wiki.delete(campaignId, playerId(), pageId));
        return Response.noContent().build();
    }

    /** Alle Seiten einer Kampagne, sortiert nach Kategorie-Reihenfolge und Titel (ohne Rechteprüfung). */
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

    private Long playerId() {
        return securityIdentityService.getCurrentPlayerId(securityIdentity);
    }

    /** Fehler des Service als JSON {"error": "..."} wie bisher. */
    private static <T> T call(java.util.function.Supplier<T> action) {
        try {
            return action.get();
        } catch (CampaignActionException e) {
            throw StoryAccess.error(e.status(), e.getMessage());
        }
    }
}
