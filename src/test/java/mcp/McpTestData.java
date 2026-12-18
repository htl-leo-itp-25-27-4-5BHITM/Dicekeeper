package mcp;

import ability.Ability;
import background.Background;
import campaign.Campaign;
import campaign.CampaignPlayer;
import character.Character;
import character.ability.CharacterAbility;
import characterclass.CharacterClass;
import io.quarkus.narayana.jta.QuarkusTransaction;
import notification.Notification;
import player.Player;

import java.util.List;

/** Test data for the MCP tool tests. Players are found by the e-mail @TestSecurity users get. */
final class McpTestData {

    private McpTestData() {
    }

    static String email(String user) {
        return "kc_" + user + "@noemail.local";
    }

    /** Removes the users with everything they own or joined. */
    static void deleteUsers(String... users) {
        QuarkusTransaction.requiringNew().run(() -> {
            for (String user : users) {
                Player player = Player.find("email", email(user)).firstResult();
                if (player == null) {
                    continue;
                }
                for (Campaign campaign : Campaign.<Campaign>list("playerId", player.id)) {
                    deleteMemberships(CampaignPlayer.list("campaignId", campaign.id));
                    Notification.delete("referenceId", campaign.id);
                    campaign.delete();
                }
                deleteMemberships(CampaignPlayer.list("playerId", player.id));
                Notification.delete("playerId", player.id);
                player.delete();
            }
        });
    }

    private static void deleteMemberships(List<CampaignPlayer> memberships) {
        for (CampaignPlayer cp : memberships) {
            Long characterId = cp.characterId;
            cp.delete();
            if (characterId != null) {
                Character character = Character.findById(characterId);
                if (character != null) {
                    CharacterAbility.delete("character", character);
                    character.delete();
                }
            }
        }
    }

    static Long player(String user) {
        return QuarkusTransaction.requiringNew().call(() -> {
            Player existing = Player.find("email", email(user)).firstResult();
            if (existing != null) {
                return existing.id;
            }
            Player player = new Player();
            player.email = email(user);
            player.username = user;
            player.name = user;
            player.persist();
            return player.id;
        });
    }

    /** A campaign with the given DM; public so players can join. */
    static Long campaign(String dmUser, String name, boolean isPublic) {
        Long dmId = player(dmUser);
        return QuarkusTransaction.requiringNew().call(() -> {
            Campaign campaign = new Campaign();
            campaign.name = name;
            campaign.story = "Geheim";
            campaign.isPublic = isPublic;
            campaign.playerId = dmId;
            campaign.persist();
            new CampaignPlayer(campaign.id, dmId, "DM").persist();
            return campaign.id;
        });
    }

    static Long membership(Long campaignId, String user, String role) {
        Long playerId = player(user);
        return QuarkusTransaction.requiringNew().call(() -> {
            CampaignPlayer cp = new CampaignPlayer(campaignId, playerId, role);
            cp.persist();
            return cp.id;
        });
    }

    /** Classes, backgrounds and abilities as in production (the test database starts empty). */
    static void rulesData() {
        QuarkusTransaction.requiringNew().run(() -> {
            if (CharacterClass.count() == 0) {
                for (String name : List.of("Barbarian", "Wizard")) {
                    CharacterClass clazz = new CharacterClass();
                    clazz.name = name;
                    clazz.description = name + " description";
                    clazz.persist();
                }
            }
            if (Background.count() == 0) {
                Background background = new Background();
                background.name = "Sage";
                background.description = "Scholar";
                background.skills = "Arcana, History";
                background.persist();
            }
            if (Ability.count() == 0) {
                for (String name : List.of("Strength", "Dexterity", "Constitution", "Intelligence", "Wisdom", "Charisma")) {
                    Ability ability = new Ability();
                    ability.name = name;
                    ability.persist();
                }
            }
        });
    }

    static Long classId(String name) {
        return QuarkusTransaction.requiringNew().call(() ->
                CharacterClass.<CharacterClass>find("name", name).firstResult().id);
    }

    static Long backgroundId() {
        return QuarkusTransaction.requiringNew().call(() -> Background.<Background>findAll().firstResult().id);
    }

    static CampaignPlayer membershipOf(Long campaignId, String user) {
        Long playerId = player(user);
        return QuarkusTransaction.requiringNew().call(() ->
                CampaignPlayer.<CampaignPlayer>find("campaignId = ?1 and playerId = ?2", campaignId, playerId).firstResult());
    }

    static long notifications(String user, String type) {
        Long playerId = player(user);
        return QuarkusTransaction.requiringNew().call(() ->
                Notification.count("playerId = ?1 and type = ?2", playerId, type));
    }
}
