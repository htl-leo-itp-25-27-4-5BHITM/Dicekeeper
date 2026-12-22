package characterclass;

import io.quarkus.narayana.jta.QuarkusTransaction;
import io.quarkus.runtime.LaunchMode;
import io.quarkus.runtime.StartupEvent;
import jakarta.enterprise.context.ApplicationScoped;
import jakarta.enterprise.event.Observes;
import jakarta.inject.Inject;
import jakarta.persistence.EntityManager;
import org.jboss.logging.Logger;

import java.io.IOException;
import java.io.InputStream;
import java.nio.charset.StandardCharsets;
import java.util.ArrayList;
import java.util.List;

/** Restores only missing local/test reference data; never changes a non-empty table. */
@ApplicationScoped
public class CharacterClassReferenceDataInitializer {
    private static final Logger LOG = Logger.getLogger(CharacterClassReferenceDataInitializer.class);

    @Inject
    EntityManager entityManager;

    void onStart(@Observes StartupEvent event) {
        if (LaunchMode.current() != LaunchMode.DEVELOPMENT && LaunchMode.current() != LaunchMode.TEST) {
            return;
        }
        try {
            QuarkusTransaction.requiringNew().run(this::seedIfEmpty);
        } catch (Exception exception) {
            throw new IllegalStateException("Could not initialize development character classes", exception);
        }
    }

    private void seedIfEmpty() {
        String sql = loadImportSql();
        seedIfEmpty("class", classSeedStatements(sql), "character class");
        seedIfEmpty("background", backgroundSeedStatements(sql), "background");
        seedIfEmpty("ability", abilitySeedStatements(sql), "ability");
    }

    private void seedIfEmpty(String table, List<String> statements, String label) {
        long count = ((Number) entityManager.createNativeQuery("select count(*) from " + table).getSingleResult()).longValue();
        if (count != 0) {
            LOG.debugf("%s reference data already present (%d rows); leaving it unchanged", label, count);
            return;
        }
        for (String statement : statements) entityManager.createNativeQuery(statement).executeUpdate();
        LOG.infof("Initialized empty %s reference table with %d rows from bundled import.sql", label, statements.size());
    }

    private String loadImportSql() {
        try (InputStream input = Thread.currentThread().getContextClassLoader().getResourceAsStream("import.sql")) {
            if (input == null) throw new IllegalStateException("Bundled import.sql is missing");
            return new String(input.readAllBytes(), StandardCharsets.UTF_8);
        } catch (IOException exception) {
            throw new IllegalStateException("Could not read bundled import.sql", exception);
        }
    }

    static List<String> classSeedStatements(String sql) {
        return statementsFor(sql, "class");
    }

    static List<String> backgroundSeedStatements(String sql) {
        return statementsFor(sql, "background");
    }

    static List<String> abilitySeedStatements(String sql) {
        return statementsFor(sql, "ability");
    }

    private static List<String> statementsFor(String sql, String table) {
        List<String> statements = new ArrayList<>();
        StringBuilder current = new StringBuilder();
        boolean quoted = false;
        for (int i = 0; i < sql.length(); i++) {
            char character = sql.charAt(i);
            current.append(character);
            if (character == '\'' && (i == 0 || sql.charAt(i - 1) != '\\')) quoted = !quoted;
            if (character == ';' && !quoted) {
                String statement = current.toString().trim();
                String prefix = "insert into ";
                String normalized = statement.toLowerCase().replaceAll("\\s+", " ");
                if (normalized.startsWith(prefix + "public." + table)
                        || normalized.startsWith(prefix + table)) statements.add(statement);
                current.setLength(0);
            }
        }
        return statements;
    }
}
