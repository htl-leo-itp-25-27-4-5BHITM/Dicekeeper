package character;

import ability.Ability;
import background.Background;
import campaign.CampaignActionException;
import campaign.CampaignPlayer;
import campaign.CharacterReviewService;
import character.ability.CharacterAbility;
import characterclass.CharacterClass;
import jakarta.enterprise.context.ApplicationScoped;
import jakarta.inject.Inject;
import jakarta.transaction.Transactional;

import java.util.LinkedHashMap;
import java.util.List;
import java.util.Locale;
import java.util.Map;

/**
 * Creates and changes a player's character for one campaign with the same rules as the
 * web wizard (level 1, fixed race and alignment lists, 27-point buy with scores 8-15).
 * The character belongs to the player through their campaign membership.
 */
@ApplicationScoped
public class CharacterCreationService {

    public static final int NAME_MAX_LENGTH = 100;
    public static final int POINT_BUY_BUDGET = 27;
    public static final int MIN_SCORE = 8;
    public static final int MAX_SCORE = 15;

    /** Same choices as the character wizard in the web app. */
    public static final List<String> RACES = List.of(
            "Human", "Elf", "Dwarf", "Halfling", "Dragonborn", "Gnome", "Half-Elf", "Half-Orc", "Tiefling");
    public static final List<String> ALIGNMENTS = List.of(
            "Lawful Good", "Neutral Good", "Chaotic Good",
            "Lawful Neutral", "True Neutral", "Chaotic Neutral",
            "Lawful Evil", "Neutral Evil", "Chaotic Evil");
    /** Ability keys in display order; matched against ability names by their first three letters. */
    public static final List<String> ABILITY_KEYS = List.of("STR", "DEX", "CON", "INT", "WIS", "CHA");
    /** Point-buy cost per score (D&D 5e). */
    public static final Map<Integer, Integer> POINT_COST = Map.of(
            8, 0, 9, 1, 10, 2, 11, 3, 12, 4, 13, 5, 14, 7, 15, 9);

    @Inject
    CharacterReviewService reviewService;

    /**
     * Character data from the player. For a new character everything but background and backstory
     * is required; for a change, null fields stay as they are. Ability scores are keyed STR, DEX, ...
     */
    public record CharacterDraft(String name, String race, String alignment, Long classId, Long backgroundId,
                                 String backstory, Map<String, Integer> abilityScores) {
    }

    /** Creates the character and submits it to the DM of the campaign. */
    @Transactional
    public CampaignPlayer createAndSubmit(Long campaignId, Long playerId, CharacterDraft draft) {
        CampaignPlayer cp = playerMembership(campaignId, playerId);
        if ("PENDING".equals(cp.characterStatus)) {
            throw CampaignActionException.conflict(
                    "Your character is already waiting for the DM. Change it instead of creating a new one.");
        }
        if ("APPROVED".equals(cp.characterStatus)) {
            throw CampaignActionException.conflict("Your character in this campaign is already approved");
        }
        if (draft == null || isBlank(draft.name()) || isBlank(draft.race()) || isBlank(draft.alignment())
                || draft.classId() == null || draft.abilityScores() == null) {
            throw CampaignActionException.invalid(
                    "name, race, alignment, class and all six ability scores are required");
        }

        Character character = new Character();
        character.level = 1;
        character.isCreated = true;
        apply(character, draft);
        character.persist();
        saveAbilityScores(character, draft.abilityScores());

        return reviewService.submit(campaignId, playerId, character.id);
    }

    /**
     * Changes the player's character in the campaign while the DM has not approved it yet.
     * A rejected character is submitted again automatically.
     */
    @Transactional
    public CampaignPlayer updateOwn(Long campaignId, Long playerId, CharacterDraft draft) {
        CampaignPlayer cp = playerMembership(campaignId, playerId);
        Character character = cp.characterId == null ? null : Character.findById(cp.characterId);
        if (character == null) {
            throw CampaignActionException.notFound("You have no character in this campaign yet");
        }
        if ("APPROVED".equals(cp.characterStatus)) {
            throw CampaignActionException.conflict("Approved characters can only be changed by the DM");
        }
        if (draft == null) {
            throw CampaignActionException.invalid("Nothing to change");
        }
        apply(character, draft);
        if (draft.abilityScores() != null) {
            saveAbilityScores(character, draft.abilityScores());
        }
        if ("REJECTED".equals(cp.characterStatus)) {
            return reviewService.resubmit(campaignId, playerId);
        }
        return cp;
    }

    /** The character with class, background and ability scores resolved. */
    @Transactional
    public CharacterDTO sheet(Long characterId) {
        Character character = characterId == null ? null : Character.findById(characterId);
        if (character == null) {
            return null;
        }
        CharacterClass clazz = character.classId == 0 ? null : CharacterClass.findById(character.classId);
        Background background = character.backgroundId == 0 ? null : Background.findById((long) character.backgroundId);
        List<CharacterAbility> scores = CharacterAbility.list("character", character);
        return CharacterDTO.fromEntityWithRelations(character, clazz, background, scores);
    }

    /** Total point-buy cost; throws if a score is missing or outside 8-15, or the budget is exceeded. */
    public static int validatePointBuy(Map<String, Integer> scores) {
        Map<String, Integer> normalized = normalizeScores(scores);
        int total = 0;
        for (String key : ABILITY_KEYS) {
            Integer score = normalized.get(key);
            if (score == null) {
                throw CampaignActionException.invalid("Ability score " + key + " is missing");
            }
            if (score < MIN_SCORE || score > MAX_SCORE) {
                throw CampaignActionException.invalid(
                        "Ability score " + key + " must be between " + MIN_SCORE + " and " + MAX_SCORE + " (point buy)");
            }
            total += POINT_COST.get(score);
        }
        if (total > POINT_BUY_BUDGET) {
            throw CampaignActionException.invalid(
                    "Ability scores cost " + total + " points, but point buy allows " + POINT_BUY_BUDGET);
        }
        return total;
    }

    private void apply(Character character, CharacterDraft draft) {
        if (draft.name() != null) {
            String name = draft.name().trim();
            if (name.isEmpty() || name.length() > NAME_MAX_LENGTH) {
                throw CampaignActionException.invalid("Name must be 1 to " + NAME_MAX_LENGTH + " characters");
            }
            character.name = name;
        }
        if (draft.race() != null) {
            character.race = pick(RACES, draft.race(), "race");
        }
        if (draft.alignment() != null) {
            character.alignment = pick(ALIGNMENTS, draft.alignment(), "alignment");
        }
        if (draft.classId() != null) {
            if (CharacterClass.findById(draft.classId()) == null) {
                throw CampaignActionException.invalid("Unknown class id " + draft.classId());
            }
            character.classId = draft.classId();
        }
        if (draft.backgroundId() != null) {
            if (Background.findById(draft.backgroundId()) == null) {
                throw CampaignActionException.invalid("Unknown background id " + draft.backgroundId());
            }
            character.backgroundId = draft.backgroundId().intValue();
        }
        if (draft.backstory() != null) {
            character.info = draft.backstory().isBlank() ? null : draft.backstory().trim();
        }
        if (draft.abilityScores() != null) {
            validatePointBuy(draft.abilityScores());
        }
    }

    private void saveAbilityScores(Character character, Map<String, Integer> scores) {
        Map<String, Integer> normalized = normalizeScores(scores);
        List<Ability> abilities = Ability.listAll();
        for (String key : ABILITY_KEYS) {
            Ability ability = abilities.stream()
                    .filter(a -> a.name != null && a.name.toUpperCase(Locale.ROOT).startsWith(key))
                    .findFirst()
                    .orElseThrow(() -> new IllegalStateException("Ability " + key + " is missing in the database"));
            CharacterAbility ca = CharacterAbility.find("character = ?1 and ability = ?2", character, ability).firstResult();
            if (ca == null) {
                ca = new CharacterAbility();
                ca.character = character;
                ca.ability = ability;
            }
            ca.score = normalized.get(key);
            ca.persist();
        }
    }

    private static Map<String, Integer> normalizeScores(Map<String, Integer> scores) {
        Map<String, Integer> normalized = new LinkedHashMap<>();
        if (scores != null) {
            scores.forEach((key, value) -> {
                if (key != null && key.length() >= 3) {
                    normalized.put(key.substring(0, 3).toUpperCase(Locale.ROOT), value);
                }
            });
        }
        return normalized;
    }

    private CampaignPlayer playerMembership(Long campaignId, Long playerId) {
        CampaignPlayer cp = CampaignPlayer.find("campaignId = ?1 and playerId = ?2", campaignId, playerId).firstResult();
        if (cp == null) {
            throw CampaignActionException.notFound("You are not a member of campaign " + campaignId);
        }
        if ("DM".equals(cp.role)) {
            throw CampaignActionException.invalid("The DM does not need a character in their own campaign");
        }
        return cp;
    }

    private static String pick(List<String> allowed, String value, String what) {
        return allowed.stream()
                .filter(option -> option.equalsIgnoreCase(value.trim()))
                .findFirst()
                .orElseThrow(() -> CampaignActionException.invalid(
                        "Unknown " + what + " '" + value + "'. Allowed: " + String.join(", ", allowed)));
    }

    private static boolean isBlank(String value) {
        return value == null || value.isBlank();
    }
}
