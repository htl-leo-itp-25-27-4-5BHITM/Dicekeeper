package database;

import ai.story.StoryDemoData;
import campaign.Campaign;
import io.quarkus.arc.profile.IfBuildProfile;
import io.quarkus.narayana.jta.QuarkusTransaction;
import io.quarkus.runtime.StartupEvent;
import jakarta.annotation.Priority;
import jakarta.enterprise.context.ApplicationScoped;
import jakarta.enterprise.event.Observes;
import jakarta.interceptor.Interceptor;
import org.eclipse.microprofile.config.inject.ConfigProperty;
import org.jboss.logging.Logger;
import player.Player;

import java.util.Locale;

/**
 * DEV-ONLY: Legt beim Start von quarkus:dev für den Testnutzer Max (Seed-Daten, max@htl.at) die
 * Demo-Kampagne „Die Laternen von Morvhal“ mit Story und Story-Wiki an. Idempotent, läuft nach den
 * anderen Startreparaturen (Story-Spalte 5000, Sequenzen). Nie in Prod (Build-Profil dev).
 * Aus: DEV_STORY_DEMO_ENABLED=false.
 */
@ApplicationScoped
@IfBuildProfile("dev")
public class DevStoryDemoSeed {

    private static final Logger LOG = Logger.getLogger(DevStoryDemoSeed.class);

    @ConfigProperty(name = "dicekeeper.dev.story-demo.enabled", defaultValue = "true")
    boolean enabled;

    @ConfigProperty(name = "dicekeeper.dev.story-demo.email", defaultValue = "max@htl.at")
    String email;

    void onStart(@Observes @Priority(Interceptor.Priority.APPLICATION + 1000) StartupEvent event) {
        if (!enabled) {
            return;
        }
        try {
            QuarkusTransaction.requiringNew().run(this::seed);
        } catch (Exception exception) {
            LOG.warn("Demo-Kampagne für den Story-Generator konnte nicht angelegt werden", exception);
        }
    }

    void seed() {
        Player max = Player.<Player>find("lower(email) = ?1", email.toLowerCase(Locale.ROOT)).firstResult();
        if (max == null) {
            max = Player.<Player>find("lower(username) in ('max', 'maxdragon')").firstResult();
        }
        if (max == null) {
            max = new Player();
            max.email = email;
            max.username = "MaxDragon";
            max.name = "Max";
            max.persist();
            LOG.infof("Demo: Testspieler Max angelegt (id %d)", max.id);
        }
        Campaign campaign = StoryDemoData.seedFor(max);
        if (campaign != null) {
            LOG.infof("Demo: Kampagne „%s“ mit Story-Wiki für Spieler %d angelegt (Kampagne %d, Wiki: #/campaign/%d/wiki)",
                    StoryDemoData.CAMPAIGN_NAME, max.id, campaign.id, campaign.id);
        }
    }
}
