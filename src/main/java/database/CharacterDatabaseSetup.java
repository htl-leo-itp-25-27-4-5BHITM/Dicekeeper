package database;

import io.quarkus.runtime.StartupEvent;
import jakarta.enterprise.context.ApplicationScoped;
import jakarta.enterprise.event.Observes;
import jakarta.inject.Inject;
import jakarta.persistence.EntityManager;
import jakarta.transaction.Transactional;
import org.eclipse.microprofile.config.inject.ConfigProperty;
import org.hibernate.Session;

import java.io.IOException;
import java.io.InputStream;
import java.nio.charset.StandardCharsets;
import java.sql.Statement;

@ApplicationScoped
public class CharacterDatabaseSetup {

    @ConfigProperty(name = "dicekeeper.database.initialize-character-data", defaultValue = "false")
    boolean enabled;

    @Inject
    EntityManager entityManager;

    @Transactional
    void onStart(@Observes StartupEvent event) {
        if (!enabled) {
            return;
        }

        // Hibernate's schema update has already run. The catalog lock serializes the
        // bootstrap and migrations when multiple instances start at the same time.
        String catalog = readSql("/import.sql");
        String backstoryMigration = readSql("/database/character-backstory.sql");
        String foreignKeys = readSql("/database/foreign-keys.sql");
        entityManager.unwrap(Session.class).doWork(connection -> {
            try (Statement statement = connection.createStatement()) {
                statement.execute(catalog);
                statement.execute(backstoryMigration);
                statement.execute(foreignKeys);
            }
        });
    }

    private String readSql(String resource) {
        try (InputStream stream = CharacterDatabaseSetup.class.getResourceAsStream(resource)) {
            if (stream == null) {
                throw new IllegalStateException("Missing character database script " + resource);
            }
            return new String(stream.readAllBytes(), StandardCharsets.UTF_8);
        } catch (IOException exception) {
            throw new IllegalStateException("Could not read character database script " + resource, exception);
        }
    }
}
