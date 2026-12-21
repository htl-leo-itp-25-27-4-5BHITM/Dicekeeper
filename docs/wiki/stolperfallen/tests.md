---
titel: Stolperfallen Tests
stand: 2026-12-18
code: [src/test, tests, playwright.config.js, pom.xml]
quellen: [docs/dm-workspace.md, git log 2026-11-23 CampaignStoryLengthTest]
---
# Stolperfallen Tests

- **`./mvnw test` ohne `-P '!dev'`** kann Port-Forwards starten wollen (Profil `dev` hängt an `quarkus.launch.mode=dev`). In CI und Containern immer `-P '!dev'`.
- **Tests nicht voneinander abhängig machen:** `CampaignStoryLengthTest` hing an `FeedbackTestData` und musste entkoppelt werden (Fix 2026-11-23). H2 nutzt eine gemeinsame In-Memory-DB pro Lauf.
- **H2 ≠ PostgreSQL:** `MODE=PostgreSQL` deckt nicht alles ab. Spaltenlängen und Migrationen auch gegen echte PostgreSQL prüfen.
- **E2E-Tests sind simuliert:** API und SSE kommen aus Fixtures. Ein grüner Playwright-Lauf beweist nichts über das Backend.
- **DM-Arbeitsbereich:** Die 4 Browsertests liefen laut Doku in der damaligen Umgebung nie (Socket- und Edge-Fehler). Ein Test mit echtem Backend und mehreren Spielern steht aus.
- **Hartcodierte Testzahlen in Doku veralten** (46 → 68 JS-Tests). Zahlen nicht ins Wiki übernehmen, sondern den Test laufen lassen.

Siehe auch: [Tests (Komponente)](../komponenten/tests.md).
