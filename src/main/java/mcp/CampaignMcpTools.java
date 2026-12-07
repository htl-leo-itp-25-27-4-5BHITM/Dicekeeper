package mcp;

import campaign.Campaign;
import campaign.CampaignService;
import com.fasterxml.jackson.annotation.JsonInclude;
import io.quarkiverse.mcp.server.Tool;
import io.quarkiverse.mcp.server.ToolArg;
import io.quarkiverse.mcp.server.ToolCallException;
import io.quarkus.security.Authenticated;
import io.quarkus.security.identity.SecurityIdentity;
import jakarta.inject.Inject;
import org.jboss.logging.Logger;
import security.SecurityIdentityService;

import java.util.List;

/**
 * MCP tools that let an external AI client (Claude, ChatGPT, ...) manage campaigns
 * on behalf of the signed-in Dicekeeper user. Phase 1: create and read campaigns only.
 * <p>
 * Every call runs as the user who granted the client access in Keycloak; the client can
 * never act for anyone else. Access to /mcp additionally requires the {@link McpScopes#CAMPAIGNS}
 * scope (see application.properties).
 */
@Authenticated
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

    @Tool(name = "create_campaign",
            title = "Kampagne erstellen",
            description = """
                    Creates a new D&D campaign in Dicekeeper. The signed-in user becomes its Dungeon Master.
                    Only call this after the user confirmed name and content. The story is private DM
                    information (plot, secrets, planned twists) and is never shown to players; the
                    description is the public teaser players see. Returns the new campaign and its link.""",
            annotations = @Tool.Annotations(title = "Kampagne erstellen",
                    readOnlyHint = false, destructiveHint = false, idempotentHint = false, openWorldHint = false),
            structuredContent = true)
    public McpCampaign createCampaign(
            @ToolArg(description = "Campaign name, shown everywhere in Dicekeeper.") String name,
            @ToolArg(description = "Public description for players (max. 1000 characters).", required = false) String description,
            @ToolArg(description = "Private DM story: plot, secrets, NPC motives (max. " + Campaign.STORY_MAX_LENGTH + " characters).", required = false) String story,
            @ToolArg(description = "Maximum number of players (1 or more). Leave out for no limit.", required = false) Integer maxPlayerCount,
            @ToolArg(description = "Whether the campaign is listed publicly so other users can find and join it. Defaults to false.", required = false) Boolean isPublic) {

        if (description != null && description.length() > 1000) {
            throw new ToolCallException("Description must be at most 1000 characters");
        }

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
}
