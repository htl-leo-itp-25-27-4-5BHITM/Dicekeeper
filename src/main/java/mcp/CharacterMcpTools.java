package mcp;

import ability.Ability;
import background.Background;
import campaign.Campaign;
import campaign.CampaignPlayer;
import campaign.CampaignService;
import campaign.CharacterReviewService;
import character.CharacterCreationService;
import character.CharacterCreationService.CharacterDraft;
import character.CharacterDTO;
import characterclass.CharacterClass;
import com.fasterxml.jackson.annotation.JsonInclude;
import io.quarkiverse.mcp.server.Tool;
import io.quarkiverse.mcp.server.ToolArg;
import io.quarkiverse.mcp.server.ToolCallException;
import io.quarkus.security.identity.SecurityIdentity;
import jakarta.annotation.security.RolesAllowed;
import jakarta.inject.Inject;
import jakarta.transaction.Transactional;
import org.jboss.logging.Logger;
import player.Player;
import security.SecurityIdentityService;

import java.util.Comparator;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;

/**
 * MCP tools for characters. Players join a public campaign and build their level-1 character with
 * the AI; it goes to the DM for approval like one made in the web wizard. DMs review submitted
 * characters. Every tool here needs the {@link McpScopes#CHARACTERS} scope.
 */
@RolesAllowed(McpScopes.CHARACTERS)
public class CharacterMcpTools {

    private static final Logger LOG = Logger.getLogger(CharacterMcpTools.class);

    @Inject
    CharacterCreationService characterService;

    @Inject
    CharacterReviewService reviewService;

    @Inject
    CampaignService campaignService;

    @Inject
    SecurityIdentityService securityIdentityService;

    @Inject
    SecurityIdentity identity;

    @Inject
    McpLinks links;

    // ---- Player ---------------------------------------------------------------------------------

    @Tool(name = "get_character_options",
            title = "Charakter-Optionen",
            description = """
                    Returns everything needed to build a Dicekeeper character: classes and backgrounds with ids
                    and descriptions, the allowed races and alignments, and the point-buy rules for ability
                    scores. Call it before create_character and only offer the user these options.""",
            annotations = @Tool.Annotations(title = "Charakter-Optionen",
                    readOnlyHint = true, destructiveHint = false, idempotentHint = true, openWorldHint = false),
            structuredContent = true)
    @Transactional
    public McpCharacterOptions getCharacterOptions() {
        List<McpOption> classes = CharacterClass.<CharacterClass>listAll().stream()
                .sorted(Comparator.comparing(c -> c.id))
                .map(c -> new McpOption(c.id, c.name, c.description, null, null))
                .toList();
        List<McpOption> backgrounds = Background.<Background>listAll().stream()
                .sorted(Comparator.comparing(b -> b.id))
                .map(b -> new McpOption(b.id, b.name, b.description, b.skills, b.feat))
                .toList();
        List<String> abilities = Ability.<Ability>listAll().stream()
                .sorted(Comparator.comparing(a -> a.id))
                .map(a -> a.name)
                .toList();
        Map<String, Integer> cost = new LinkedHashMap<>();
        CharacterCreationService.POINT_COST.entrySet().stream()
                .sorted(Map.Entry.comparingByKey())
                .forEach(e -> cost.put(String.valueOf(e.getKey()), e.getValue()));
        return new McpCharacterOptions(classes, backgrounds, CharacterCreationService.RACES,
                CharacterCreationService.ALIGNMENTS, abilities,
                new McpPointBuy(CharacterCreationService.POINT_BUY_BUDGET, CharacterCreationService.MIN_SCORE,
                        CharacterCreationService.MAX_SCORE, cost,
                        "Every ability starts at 8. Raising it costs points from the table; the six costs together "
                                + "may not exceed the budget. Characters start at level 1."));
    }

    @Tool(name = "list_joinable_campaigns",
            title = "Offene Kampagnen",
            description = "Lists public campaigns that have not started yet, so the user can pick one to join as a player.",
            annotations = @Tool.Annotations(title = "Offene Kampagnen",
                    readOnlyHint = true, destructiveHint = false, idempotentHint = true, openWorldHint = false),
            structuredContent = true)
    @Transactional
    public McpJoinableList listJoinableCampaigns() {
        return new McpJoinableList(campaignService.listJoinable().stream()
                .map(c -> new McpJoinable(c.id, c.name, c.description, c.maxPlayerCount,
                        CampaignPlayer.count("campaignId = ?1 and role = 'PLAYER'", c.id), links.campaign(c.id)))
                .toList());
    }

    @Tool(name = "join_campaign",
            title = "Kampagne beitreten",
            description = "Joins a public campaign as a player. Afterwards the user needs a character: use create_character.",
            annotations = @Tool.Annotations(title = "Kampagne beitreten",
                    readOnlyHint = false, destructiveHint = false, idempotentHint = false, openWorldHint = false),
            structuredContent = true)
    public McpMyCharacter joinCampaign(
            @ToolArg(description = "Campaign id, e.g. from list_joinable_campaigns.") long campaignId) {
        Long playerId = currentPlayerId();
        CampaignPlayer cp = McpErrors.call(() -> campaignService.join(campaignId, playerId));
        LOG.infof("MCP join_campaign: player %d joined campaign %d via client '%s'",
                playerId, campaignId, McpClientInfo.clientId(identity));
        return myCharacter(cp);
    }

    @Tool(name = "create_character",
            title = "Charakter erstellen",
            description = """
                    Creates the signed-in player's level-1 character for a campaign they joined and submits it
                    to the DM for approval. Use only ids and values from get_character_options. Ability scores
                    use point buy: each 8-15, total cost at most 27. Show the user the finished character and
                    get their OK before calling this.""",
            annotations = @Tool.Annotations(title = "Charakter erstellen",
                    readOnlyHint = false, destructiveHint = false, idempotentHint = false, openWorldHint = false),
            structuredContent = true)
    public McpMyCharacter createCharacter(
            @ToolArg(description = "Campaign id the user is a player in.") long campaignId,
            @ToolArg(description = "Character name (max. 100 characters).") String name,
            @ToolArg(description = "Race, one of the races from get_character_options.") String race,
            @ToolArg(description = "Alignment, one of the alignments from get_character_options.") String alignment,
            @ToolArg(description = "Class id from get_character_options.") long classId,
            @ToolArg(description = "Background id from get_character_options.", required = false) Long backgroundId,
            @ToolArg(description = "Backstory in a few paragraphs.", required = false) String backstory,
            @ToolArg(description = "Strength score (8-15).") int strength,
            @ToolArg(description = "Dexterity score (8-15).") int dexterity,
            @ToolArg(description = "Constitution score (8-15).") int constitution,
            @ToolArg(description = "Intelligence score (8-15).") int intelligence,
            @ToolArg(description = "Wisdom score (8-15).") int wisdom,
            @ToolArg(description = "Charisma score (8-15).") int charisma) {

        CharacterDraft draft = new CharacterDraft(name, race, alignment, classId, backgroundId, backstory,
                scores(strength, dexterity, constitution, intelligence, wisdom, charisma));
        Long playerId = currentPlayerId();
        CampaignPlayer cp = McpErrors.call(() -> characterService.createAndSubmit(campaignId, playerId, draft));
        LOG.infof("MCP create_character: player %d submitted character %d in campaign %d via client '%s'",
                playerId, cp.characterId, campaignId, McpClientInfo.clientId(identity));
        return myCharacter(cp);
    }

    @Tool(name = "get_my_character",
            title = "Mein Charakter",
            description = """
                    Shows the signed-in player's character in a campaign with its review status
                    (NONE, PENDING, APPROVED, REJECTED) and, if rejected, the DM's notes on what to change.""",
            annotations = @Tool.Annotations(title = "Mein Charakter",
                    readOnlyHint = true, destructiveHint = false, idempotentHint = true, openWorldHint = false),
            structuredContent = true)
    @Transactional
    public McpMyCharacter getMyCharacter(@ToolArg(description = "Campaign id.") long campaignId) {
        CampaignPlayer cp = CampaignPlayer.find("campaignId = ?1 and playerId = ?2", campaignId, currentPlayerId())
                .firstResult();
        if (cp == null) {
            throw new ToolCallException("You are not a member of campaign " + campaignId);
        }
        return myCharacter(cp);
    }

    @Tool(name = "update_my_character",
            title = "Charakter ändern",
            description = """
                    Changes the signed-in player's character in a campaign before the DM approved it, e.g. to
                    address the DM's notes. Only the fields you pass change. If you change ability scores, pass
                    all six. A rejected character is sent to the DM again automatically.""",
            annotations = @Tool.Annotations(title = "Charakter ändern",
                    readOnlyHint = false, destructiveHint = true, idempotentHint = true, openWorldHint = false),
            structuredContent = true)
    public McpMyCharacter updateMyCharacter(
            @ToolArg(description = "Campaign id.") long campaignId,
            @ToolArg(description = "New name.", required = false) String name,
            @ToolArg(description = "New race from get_character_options.", required = false) String race,
            @ToolArg(description = "New alignment from get_character_options.", required = false) String alignment,
            @ToolArg(description = "New class id.", required = false) Long classId,
            @ToolArg(description = "New background id.", required = false) Long backgroundId,
            @ToolArg(description = "New backstory; replaces the old one.", required = false) String backstory,
            @ToolArg(description = "Strength (8-15); pass all six scores or none.", required = false) Integer strength,
            @ToolArg(description = "Dexterity (8-15).", required = false) Integer dexterity,
            @ToolArg(description = "Constitution (8-15).", required = false) Integer constitution,
            @ToolArg(description = "Intelligence (8-15).", required = false) Integer intelligence,
            @ToolArg(description = "Wisdom (8-15).", required = false) Integer wisdom,
            @ToolArg(description = "Charisma (8-15).", required = false) Integer charisma) {

        Integer[] all = {strength, dexterity, constitution, intelligence, wisdom, charisma};
        long given = java.util.Arrays.stream(all).filter(java.util.Objects::nonNull).count();
        if (given != 0 && given != all.length) {
            throw new ToolCallException("Pass all six ability scores or none of them");
        }
        Map<String, Integer> abilityScores = given == 0 ? null
                : scores(strength, dexterity, constitution, intelligence, wisdom, charisma);
        CharacterDraft draft = new CharacterDraft(name, race, alignment, classId, backgroundId, backstory, abilityScores);
        Long playerId = currentPlayerId();
        CampaignPlayer cp = McpErrors.call(() -> characterService.updateOwn(campaignId, playerId, draft));
        LOG.infof("MCP update_my_character: player %d changed character %d in campaign %d via client '%s'",
                playerId, cp.characterId, campaignId, McpClientInfo.clientId(identity));
        return myCharacter(cp);
    }

    // ---- DM -------------------------------------------------------------------------------------

    @Tool(name = "list_pending_characters",
            title = "Eingereichte Charaktere",
            description = """
                    For the DM of a campaign: lists characters players submitted for approval, with class,
                    background, ability scores and backstory, so you can check them against the D&D 5e rules
                    and the campaign before the DM approves or rejects them.""",
            annotations = @Tool.Annotations(title = "Eingereichte Charaktere",
                    readOnlyHint = true, destructiveHint = false, idempotentHint = true, openWorldHint = false),
            structuredContent = true)
    @Transactional
    public McpPendingList listPendingCharacters(@ToolArg(description = "Campaign id.") long campaignId) {
        Long dmId = currentPlayerId();
        List<CampaignPlayer> pending = McpErrors.call(() -> reviewService.pending(campaignId, dmId));
        return new McpPendingList(pending.stream().map(cp -> {
            Player player = Player.findById(cp.playerId);
            String playerName = player != null && player.username != null ? player.username : "Player " + cp.playerId;
            return new McpPending(cp.id, cp.playerId, playerName, McpCharacterSheet.of(characterService.sheet(cp.characterId)));
        }).toList());
    }

    @Tool(name = "approve_character",
            title = "Charakter freigeben",
            description = "For the DM: approves a submitted character. Only do this when the DM explicitly said so.",
            annotations = @Tool.Annotations(title = "Charakter freigeben",
                    readOnlyHint = false, destructiveHint = false, idempotentHint = false, openWorldHint = false),
            structuredContent = true)
    public McpReviewResult approveCharacter(
            @ToolArg(description = "Campaign id.") long campaignId,
            @ToolArg(description = "membershipId from list_pending_characters.") long membershipId) {
        Long dmId = currentPlayerId();
        CampaignPlayer cp = McpErrors.call(() -> reviewService.approve(campaignId, membershipId, dmId));
        LOG.infof("MCP approve_character: DM %d approved membership %d in campaign %d via client '%s'",
                dmId, membershipId, campaignId, McpClientInfo.clientId(identity));
        return new McpReviewResult(cp.id, cp.playerId, cp.characterId, cp.characterStatus, null);
    }

    @Tool(name = "reject_character",
            title = "Charakter zurückweisen",
            description = """
                    For the DM: sends a submitted character back to the player with notes on what to change.
                    The player is notified and can fix it. Only do this when the DM explicitly said so.""",
            annotations = @Tool.Annotations(title = "Charakter zurückweisen",
                    readOnlyHint = false, destructiveHint = false, idempotentHint = false, openWorldHint = false),
            structuredContent = true)
    public McpReviewResult rejectCharacter(
            @ToolArg(description = "Campaign id.") long campaignId,
            @ToolArg(description = "membershipId from list_pending_characters.") long membershipId,
            @ToolArg(description = "What the player should change, written to the player.") String notes) {
        if (notes == null || notes.isBlank()) {
            throw new ToolCallException("Notes for the player are required");
        }
        Long dmId = currentPlayerId();
        CampaignPlayer cp = McpErrors.call(() -> reviewService.reject(campaignId, membershipId, dmId, notes.trim()));
        LOG.infof("MCP reject_character: DM %d rejected membership %d in campaign %d via client '%s'",
                dmId, membershipId, campaignId, McpClientInfo.clientId(identity));
        return new McpReviewResult(cp.id, cp.playerId, cp.characterId, cp.characterStatus, cp.dmNotes);
    }

    // ---- helpers --------------------------------------------------------------------------------

    private Long currentPlayerId() {
        return securityIdentityService.getCurrentPlayerId(identity);
    }

    private static Map<String, Integer> scores(int str, int dex, int con, int intel, int wis, int cha) {
        Map<String, Integer> scores = new LinkedHashMap<>();
        scores.put("STR", str);
        scores.put("DEX", dex);
        scores.put("CON", con);
        scores.put("INT", intel);
        scores.put("WIS", wis);
        scores.put("CHA", cha);
        return scores;
    }

    private McpMyCharacter myCharacter(CampaignPlayer cp) {
        Campaign campaign = Campaign.findById(cp.campaignId);
        return new McpMyCharacter(cp.campaignId, campaign == null ? null : campaign.name, cp.id,
                cp.characterStatus, cp.dmNotes, McpCharacterSheet.of(characterService.sheet(cp.characterId)),
                links.campaign(cp.campaignId));
    }

    // ---- results --------------------------------------------------------------------------------

    @JsonInclude(JsonInclude.Include.NON_NULL)
    public record McpOption(Long id, String name, String description, String skills, String feat) {
    }

    @JsonInclude(JsonInclude.Include.NON_NULL)
    public record McpPointBuy(int budget, int minScore, int maxScore, Map<String, Integer> costPerScore, String rules) {
    }

    @JsonInclude(JsonInclude.Include.NON_NULL)
    public record McpCharacterOptions(List<McpOption> classes, List<McpOption> backgrounds, List<String> races,
                                      List<String> alignments, List<String> abilities, McpPointBuy pointBuy) {
    }

    @JsonInclude(JsonInclude.Include.NON_NULL)
    public record McpJoinable(Long id, String name, String description, Integer maxPlayerCount, long playerCount,
                              String url) {
    }

    public record McpJoinableList(List<McpJoinable> campaigns) {
    }

    @JsonInclude(JsonInclude.Include.NON_NULL)
    public record McpMyCharacter(Long campaignId, String campaignName, Long membershipId, String status,
                                 String dmNotes, McpCharacterSheet character, String url) {
    }

    /** Character as the AI client sees it; empty fields are left out. */
    @JsonInclude(JsonInclude.Include.NON_NULL)
    public record McpCharacterSheet(Long id, String name, Integer level, String race, String alignment,
                                    String className, String backgroundName, String backstory,
                                    Map<String, Integer> abilityScores) {

        static McpCharacterSheet of(CharacterDTO dto) {
            if (dto == null) {
                return null;
            }
            Map<String, Integer> scores = new LinkedHashMap<>();
            if (dto.abilityScores != null) {
                dto.abilityScores.stream()
                        .sorted(Comparator.comparing(a -> a.abilityId))
                        .forEach(a -> scores.put(a.abilityName, a.score));
            }
            return new McpCharacterSheet(dto.id, dto.name, dto.level, dto.race, dto.alignment,
                    dto.characterClass == null ? null : dto.characterClass.name,
                    dto.background == null ? null : dto.background.name, dto.info, scores);
        }
    }

    @JsonInclude(JsonInclude.Include.NON_NULL)
    public record McpPending(Long membershipId, Long playerId, String playerName, McpCharacterSheet character) {
    }

    public record McpPendingList(List<McpPending> characters) {
    }

    @JsonInclude(JsonInclude.Include.NON_NULL)
    public record McpReviewResult(Long membershipId, Long playerId, Long characterId, String status, String dmNotes) {
    }
}
