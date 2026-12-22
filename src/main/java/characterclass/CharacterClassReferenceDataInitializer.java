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

/** Restores only missing local/test class reference data; never changes a non-empty table. */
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
        long count = ((Number) entityManager.createNativeQuery("select count(*) from class").getSingleResult()).longValue();
        if (count != 0) {
            LOG.debugf("Character class reference data already present (%d rows); leaving it unchanged", count);
            return;
        }

        int inserted = 0;
        for (String statement : classSeedStatements(loadImportSql())) {
            entityManager.createNativeQuery(statement).executeUpdate();
            inserted++;
        }
        LOG.infof("Initialized empty character class reference table with %d rows from bundled import.sql", inserted);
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
        List<String> statements = new ArrayList<>();
        StringBuilder current = new StringBuilder();
        boolean quoted = false;
        for (int i = 0; i < sql.length(); i++) {
            char character = sql.charAt(i);
            current.append(character);
            if (character == '\'' && (i == 0 || sql.charAt(i - 1) != '\\')) quoted = !quoted;
            if (character == ';' && !quoted) {
                String statement = current.toString().trim();
                if (statement.regionMatches(true, 0, "insert into public.class", 0, 23)
                        || statement.regionMatches(true, 0, "insert into class", 0, 17)) statements.add(statement);
                current.setLength(0);
            }
        }
        return statements;
    }
}
