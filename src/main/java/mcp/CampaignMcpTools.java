package mcp;

import campaign.Campaign;
import campaign.CampaignActionException;
import campaign.CampaignService;
import com.fasterxml.jackson.annotation.JsonInclude;
import io.quarkiverse.mcp.server.Tool;
import io.quarkiverse.mcp.server.ToolArg;
import io.quarkiverse.mcp.server.ToolCallException;
import jakarta.annotation.security.RolesAllowed;
import io.quarkus.security.identity.SecurityIdentity;
import jakarta.inject.Inject;
import jakarta.transaction.Transactional;
import org.jboss.logging.Logger;
import security.SecurityIdentityService;

import java.util.List;

/**
 * MCP tools that let an external AI client (Claude, ChatGPT, ...) manage campaigns
 * on behalf of the signed-in Dicekeeper user: create, read and edit campaigns.
 * <p>
 * Every call runs as the user who granted the client access in Keycloak; the client can
 * never act for anyone else. Every tool here needs the {@link McpScopes#CAMPAIGNS} scope.
 */
@RolesAllowed(McpScopes.CAMPAIGNS)
public class CampaignMcpTools {

    private static final Logger LOG = Logger.getLogger(CampaignMcpTools.class);

    @Inject
    CampaignService campaignService;

    @Inject
    SecurityIdentityService securityIdentityService;

    @Inject
    SecurityIdentity identity;

    @Inject
    McpLinks links;

    @Tool(name = "get_campaign_guide",
            title = "Anleitung: Kampagne erstellen",
            description = """
                    Returns Dicekeeper's guide for creating a campaign with the user: eight questions (with
                    suggestions), rules for an original D&D 5e campaign, and how to fill the campaign and its
                    story wiki. Call this FIRST whenever the user wants a new campaign, and follow it exactly.""",
            annotations = @Tool.Annotations(title = "Anleitung: Kampagne erstellen",
                    readOnlyHint = true, destructiveHint = false, idempotentHint = true, openWorldHint = false))
    public String getCampaignGuide(
            @ToolArg(description = "What the user already said about the campaign, if anything.", required = false) String idea) {
        return CampaignCreationGuide.text(idea);
    }

    @Tool(name = "create_campaign",
            title = "Kampagne erstellen",
            description = """
                    Creates a new D&D campaign in Dicekeeper. The signed-in user becomes its Dungeon Master.
                    Before using it, call get_campaign_guide and follow that guide (questions, original draft,
                    the user's OK). The story is private DM information (plot, secrets, planned twists) and is
                    never shown to players; the description is the public teaser players see. Afterwards fill
                    the story wiki with save_wiki_page as the guide says. Returns the new campaign and its link.""",
            annotations = @Tool.Annotations(title = "Kampagne erstellen",
                    readOnlyHint = false, destructiveHint = false, idempotentHint = false, openWorldHint = false),
            structuredContent = true)
    public McpCampaign createCampaign(
            @ToolArg(description = "Campaign name, shown everywhere in Dicekeeper.") String name,
            @ToolArg(description = "Public description for players (max. 1000 characters).", required = false) String description,
            @ToolArg(description = "Private DM story: plot, secrets, NPC motives (max. " + Campaign.STORY_MAX_LENGTH + " characters).", required = false) String story,
            @ToolArg(description = "Maximum number of players (1 or more). Leave out for no limit.", required = false) Integer maxPlayerCount,
            @ToolArg(description = "Whether the campaign is listed publicly so other users can find and join it. Defaults to false.", required = false) Boolean isPublic) {

        checkDescription(description);

        Campaign input = new Campaign();
        input.name = name == null ? null : name.trim();
        input.description = description;
        input.story = story;
        input.maxPlayerCount = maxPlayerCount;
        input.isPublic = Boolean.TRUE.equals(isPublic);

        Long playerId = securityIdentityService.getCurrentPlayerId(identity);
        Campaign created;
        try {
            created = campaignService.create(input, playerId);
        } catch (CampaignService.CampaignValidationException e) {
            throw new ToolCallException(e.getMessage());
        }

        LOG.infof("MCP create_campaign: player %d created campaign %d via client '%s'",
                playerId, created.id, McpClientInfo.clientId(identity));
        return McpCampaign.of(created, "DM", true, links);
    }

    @Tool(name = "list_my_campaigns",
            title = "Meine Kampagnen",
            description = "Lists the signed-in user's Dicekeeper campaigns with their role (DM or PLAYER). "
                    + "Use it to avoid duplicates and to find a campaign id.",
            annotations = @Tool.Annotations(title = "Meine Kampagnen",
                    readOnlyHint = true, destructiveHint = false, idempotentHint = true, openWorldHint = false),
            structuredContent = true)
    @Transactional
    public McpCampaignList listMyCampaigns() {
        Long playerId = securityIdentityService.getCurrentPlayerId(identity);
        List<McpCampaign> campaigns = campaignService.listForPlayer(playerId).stream()
                .map(m -> McpCampaign.of(m.campaign(), m.role(), false, links))
                .toList();
        return new McpCampaignList(campaigns);
    }

    @Tool(name = "get_campaign",
            title = "Kampagne anzeigen",
            description = "Returns one campaign the signed-in user belongs to. The private story is included "
                    + "only if the user is its Dungeon Master.",
            annotations = @Tool.Annotations(title = "Kampagne anzeigen",
                    readOnlyHint = true, destructiveHint = false, idempotentHint = true, openWorldHint = false),
            structuredContent = true)
    @Transactional
    public McpCampaign getCampaign(@ToolArg(description = "Campaign id, e.g. from list_my_campaigns.") long campaignId) {
        Long playerId = securityIdentityService.getCurrentPlayerId(identity);
        String role = campaignService.roleOf(campaignId, playerId);
        Campaign campaign = role == null ? null : Campaign.findById(campaignId);
        if (campaign == null) {
            // Same answer for "missing" and "not yours", so ids of other users' campaigns are not revealed.
            throw new ToolCallException("Campaign " + campaignId + " not found");
        }
        return McpCampaign.of(campaign, role, "DM".equals(role), links);
    }

    @Tool(name = "start_campaign",
            title = "Kampagne starten",
            description = """
                    Starts a campaign the signed-in user is the Dungeon Master of, like the "Kampagne starten"
                    button: the live game table opens for everyone, and fog of war, turn order, HP and dice from
                    earlier runs are cleared (map points stay). A started campaign no longer appears in
                    list_joinable_campaigns. Before calling, tell the user how many players have an approved
                    character (list_campaign_members) and get their explicit OK. Returns the link to the DM's
                    game table.""",
            annotations = @Tool.Annotations(title = "Kampagne starten",
                    readOnlyHint = false, destructiveHint = true, idempotentHint = false, openWorldHint = false),
            structuredContent = true)
    public McpCampaign startCampaign(@ToolArg(description = "Campaign id, e.g. from list_my_campaigns.") long campaignId) {
        Long playerId = securityIdentityService.getCurrentPlayerId(identity);
        Campaign started;
        try {
            started = campaignService.start(campaignId, playerId);
        } catch (CampaignActionException e) {
            throw new ToolCallException(e.getMessage());
        }
        LOG.infof("MCP start_campaign: player %d started campaign %d via client '%s'",
                playerId, campaignId, McpClientInfo.clientId(identity));
        McpCampaign result = McpCampaign.of(started, "DM", false, links);
        return new McpCampaign(result.id(), result.name(), result.description(), null, result.maxPlayerCount(),
                result.isPublic(), result.started(), result.role(), links.gameTable(started.id));
    }

    @Tool(name = "update_campaign",
            title = "Kampagne bearbeiten",
            description = """
                    Changes a campaign the signed-in user is the Dungeon Master of. Only the fields you pass
                    change; leave the others out. Passing story REPLACES the whole private story; to add to it,
                    use append_to_story instead. Read the story wiki (list_wiki_pages) first so changes fit the
                    campaign's canon, and update the wiki pages they affect. Confirm the changes with the user first.""",
            annotations = @Tool.Annotations(title = "Kampagne bearbeiten",
                    readOnlyHint = false, destructiveHint = true, idempotentHint = true, openWorldHint = false),
            structuredContent = true)
    public McpCampaign updateCampaign(
            @ToolArg(description = "Campaign id, e.g. from list_my_campaigns.") long campaignId,
            @ToolArg(description = "New campaign name.", required = false) String name,
            @ToolArg(description = "New public description for players (max. 1000 characters).", required = false) String description,
            @ToolArg(description = "New private DM story; replaces the current one (max. " + Campaign.STORY_MAX_LENGTH + " characters).", required = false) String story,
            @ToolArg(description = "New maximum number of players (1 or more).", required = false) Integer maxPlayerCount,
            @ToolArg(description = "Whether the campaign is listed publicly so other users can join it.", required = false) Boolean isPublic) {

        checkDescription(description);
        if (name != null && name.isBlank()) {
            throw new ToolCallException("Campaign name must not be empty");
        }
        Campaign changes = new Campaign();
        changes.isPublic = null; // the entity defaults to false; null means "keep"
        changes.started = null;
        changes.selectedMapIndex = null;
        changes.name = name == null ? null : name.trim();
        changes.description = description;
        changes.story = story;
        changes.maxPlayerCount = maxPlayerCount;
        changes.isPublic = isPublic;

        Long playerId = securityIdentityService.getCurrentPlayerId(identity);
        Campaign updated = McpErrors.call(() -> campaignService.update(campaignId, playerId, changes));
        LOG.infof("MCP update_campaign: player %d changed campaign %d via client '%s'",
                playerId, campaignId, McpClientInfo.clientId(identity));
        return McpCampaign.of(updated, "DM", true, links);
    }

    @Tool(name = "append_to_story",
            title = "Story ergänzen",
            description = """
                    Adds a section to the private DM story of a campaign the signed-in user runs, e.g. a new NPC,
                    location, secret or plot twist. The existing story is kept; the text is added at the end.
                    The whole story may hold at most """ + Campaign.STORY_MAX_LENGTH + " characters. "
                    + "Longer details (NPCs, places, secrets) belong in the story wiki (save_wiki_page).",
            annotations = @Tool.Annotations(title = "Story ergänzen",
                    readOnlyHint = false, destructiveHint = false, idempotentHint = false, openWorldHint = false),
            structuredContent = true)
    public McpCampaign appendToStory(
            @ToolArg(description = "Campaign id, e.g. from list_my_campaigns.") long campaignId,
            @ToolArg(description = "Text to add, for example \"## NPC: Mara die Schmiedin\\n...\".") String text) {

        Long playerId = securityIdentityService.getCurrentPlayerId(identity);
        Campaign updated = McpErrors.call(() -> campaignService.appendToStory(campaignId, playerId, text));
        LOG.infof("MCP append_to_story: player %d extended campaign %d via client '%s'",
                playerId, campaignId, McpClientInfo.clientId(identity));
        return McpCampaign.of(updated, "DM", true, links);
    }

    @Tool(name = "list_campaign_members",
            title = "Mitglieder anzeigen",
            description = """
                    Lists the members of a campaign the signed-in user belongs to: the DM and the players,
                    each with their character and its review status (NONE, PENDING, APPROVED, REJECTED).
                    DM notes on a rejected character are shown to the DM and to that player only.""",
            annotations = @Tool.Annotations(title = "Mitglieder anzeigen",
                    readOnlyHint = true, destructiveHint = false, idempotentHint = true, openWorldHint = false),
            structuredContent = true)
    public McpMemberList listCampaignMembers(
            @ToolArg(description = "Campaign id, e.g. from list_my_campaigns.") long campaignId) {
        Long playerId = securityIdentityService.getCurrentPlayerId(identity);
        return new McpMemberList(McpErrors.call(() -> campaignService.members(campaignId, playerId)));
    }

    private static void checkDescription(String description) {
        if (description != null && description.length() > CampaignService.DESCRIPTION_MAX_LENGTH) {
            throw new ToolCallException("Description must be at most " + CampaignService.DESCRIPTION_MAX_LENGTH + " characters");
        }
    }

    /**
     * Campaign as returned to the AI client. Empty fields are left out instead of sent as null,
     * because clients validate the result against the output schema, where every field has one type.
     */
    @JsonInclude(JsonInclude.Include.NON_NULL)
    public record McpCampaign(Long id, String name, String description, String story, Integer maxPlayerCount,
                              boolean isPublic, boolean started, String role, String url) {

        static McpCampaign of(Campaign c, String role, boolean includeStory, McpLinks links) {
            return new McpCampaign(c.id, c.name, c.description, includeStory ? c.story : null, c.maxPlayerCount,
                    Boolean.TRUE.equals(c.isPublic), Boolean.TRUE.equals(c.started), role, links.campaign(c.id));
        }
    }

    public record McpCampaignList(List<McpCampaign> campaigns) {
    }

    @JsonInclude(JsonInclude.Include.NON_NULL)
    public record McpMemberList(List<CampaignService.Member> members) {
    }
}
