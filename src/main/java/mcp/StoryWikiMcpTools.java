package mcp;

import ai.story.StoryWikiPage;
import ai.story.StoryWikiPageDTO;
import ai.story.StoryWikiService;
import campaign.CampaignActionException;
import com.fasterxml.jackson.annotation.JsonInclude;
import io.quarkiverse.mcp.server.Tool;
import io.quarkiverse.mcp.server.ToolArg;
import io.quarkiverse.mcp.server.ToolCallException;
import io.quarkus.security.identity.SecurityIdentity;
import jakarta.annotation.security.RolesAllowed;
import jakarta.inject.Inject;
import org.jboss.logging.Logger;
import security.SecurityIdentityService;

import java.util.List;

/**
 * MCP tools for a campaign's story wiki (LLM-wiki pattern): short canonical pages on plot, secrets, NPCs,
 * factions, places and items that the DM and the AI build up together. Same rules as the website's
 * story generator ({@link StoryWikiService}); only the campaign's DM can use them.
 */
@RolesAllowed(McpScopes.CAMPAIGNS)
public class StoryWikiMcpTools {

    private static final Logger LOG = Logger.getLogger(StoryWikiMcpTools.class);
    static final int PREVIEW = 100;

    @Inject
    StoryWikiService wiki;

    @Inject
    SecurityIdentityService securityIdentityService;

    @Inject
    SecurityIdentity identity;

    @Tool(name = "list_wiki_pages",
            title = "Story-Wiki anzeigen",
            description = """
                    Lists the story wiki of a campaign the signed-in user is the Dungeon Master of: every page with
                    id, category, title and the first 100 characters. The wiki is the campaign's canon and memory.
                    Read it (and the full pages you need with get_wiki_page) before writing or changing story
                    content, so names, motives and facts stay consistent.""",
            annotations = @Tool.Annotations(title = "Story-Wiki anzeigen",
                    readOnlyHint = true, destructiveHint = false, idempotentHint = true, openWorldHint = false),
            structuredContent = true)
    public McpWikiIndex listWikiPages(@ToolArg(description = "Campaign id.") long campaignId) {
        try {
            List<McpWikiEntry> pages = wiki.list(campaignId, playerId()).stream().map(McpWikiEntry::of).toList();
            return new McpWikiIndex(pages, StoryWikiPage.MAX_PAGES_PER_CAMPAIGN);
        } catch (CampaignActionException e) {
            throw new ToolCallException(e.getMessage());
        }
    }

    @Tool(name = "get_wiki_page",
            title = "Wiki-Seite lesen",
            description = "Returns one story wiki page in full.",
            annotations = @Tool.Annotations(title = "Wiki-Seite lesen",
                    readOnlyHint = true, destructiveHint = false, idempotentHint = true, openWorldHint = false),
            structuredContent = true)
    public McpWikiPage getWikiPage(
            @ToolArg(description = "Campaign id.") long campaignId,
            @ToolArg(description = "Page id from list_wiki_pages.") long pageId) {
        try {
            return McpWikiPage.of(wiki.get(campaignId, playerId(), pageId));
        } catch (CampaignActionException e) {
            throw new ToolCallException(e.getMessage());
        }
    }

    @Tool(name = "save_wiki_page",
            title = "Wiki-Seite speichern",
            description = """
                    Creates a story wiki page, or replaces the page with the same category and title (case is
                    ignored). Categories: HANDLUNG (plot, acts), GEHEIMNIS (secrets, twists), NSC (characters),
                    FRAKTION, ORT (places), GEGENSTAND (items), SONSTIGES. One page per character, place, etc.;
                    use its name as the title so pages can mention each other. Max. 120 characters title,
                    4000 characters content, 200 pages per campaign. Content must be your own invention, never
                    taken from existing works. When updating, pass the whole new content.""",
            annotations = @Tool.Annotations(title = "Wiki-Seite speichern",
                    readOnlyHint = false, destructiveHint = false, idempotentHint = true, openWorldHint = false),
            structuredContent = true)
    public McpWikiPage saveWikiPage(
            @ToolArg(description = "Campaign id.") long campaignId,
            @ToolArg(description = "HANDLUNG, GEHEIMNIS, NSC, FRAKTION, ORT, GEGENSTAND or SONSTIGES.") String category,
            @ToolArg(description = "Page title, e.g. the NPC's name (max. 120 characters).") String title,
            @ToolArg(description = "Page content as plain text (max. 4000 characters).") String content) {
        Long playerId = playerId();
        try {
            StoryWikiPageDTO page = wiki.upsert(campaignId, playerId,
                    new StoryWikiService.PageInput(category, title, content, "KI"));
            LOG.infof("MCP save_wiki_page: player %d saved page %d of campaign %d via client '%s'",
                    playerId, page.id(), campaignId, McpClientInfo.clientId(identity));
            return McpWikiPage.of(page);
        } catch (CampaignActionException e) {
            throw new ToolCallException(e.getMessage());
        }
    }

    @Tool(name = "delete_wiki_page",
            title = "Wiki-Seite löschen",
            description = "Deletes a story wiki page. This cannot be undone; confirm with the user first.",
            annotations = @Tool.Annotations(title = "Wiki-Seite löschen",
                    readOnlyHint = false, destructiveHint = true, idempotentHint = false, openWorldHint = false),
            structuredContent = true)
    public McpWikiPage deleteWikiPage(
            @ToolArg(description = "Campaign id.") long campaignId,
            @ToolArg(description = "Page id from list_wiki_pages.") long pageId) {
        Long playerId = playerId();
        try {
            StoryWikiPageDTO page = wiki.delete(campaignId, playerId, pageId);
            LOG.infof("MCP delete_wiki_page: player %d deleted page %d of campaign %d via client '%s'",
                    playerId, pageId, campaignId, McpClientInfo.clientId(identity));
            return McpWikiPage.of(page);
        } catch (CampaignActionException e) {
            throw new ToolCallException(e.getMessage());
        }
    }

    private Long playerId() {
        return securityIdentityService.getCurrentPlayerId(identity);
    }

    @JsonInclude(JsonInclude.Include.NON_NULL)
    public record McpWikiEntry(long id, String category, String title, String preview, String source) {
        static McpWikiEntry of(StoryWikiPageDTO p) {
            String content = p.content() == null ? "" : p.content();
            String preview = content.length() <= PREVIEW ? content : content.substring(0, PREVIEW) + "…";
            return new McpWikiEntry(p.id(), p.category(), p.title(), preview.isEmpty() ? null : preview, p.source());
        }
    }

    public record McpWikiIndex(List<McpWikiEntry> pages, int maxPages) {
    }

    @JsonInclude(JsonInclude.Include.NON_NULL)
    public record McpWikiPage(long id, String category, String title, String content, String source) {
        static McpWikiPage of(StoryWikiPageDTO p) {
            return new McpWikiPage(p.id(), p.category(), p.title(),
                    p.content() == null || p.content().isEmpty() ? null : p.content(), p.source());
        }
    }
}
