# Bugfix – Charakterklassen werden geladen

Status: **REVIEW**
Datum: 2026-12-22
Branch: `codex/redesign/integration`

## Tatsächliche Ursache

Die Frontend-Logik war vorhanden und rief `/api/classes` korrekt auf. Die laufende Dev-H2-Datenbank enthielt jedoch **0 Datensätze** in der Tabelle `class`. Ursache war die Kombination aus `quarkus.hibernate-orm.database.generation=update` und der dadurch nicht automatisch ausgeführten `import.sql`-Referenzinitialisierung.

Die Datenbankprüfung erfolgte lesend über eine Kopie der laufenden H2-Datei:

- vorher: `class_count = 0`
- `src/main/resources/import.sql`: 10 vorgesehene Klassen
- nach Hot-Reload: `class_count = 10` (Barbarian bis Sorcerer)

Es handelt sich um eine fehlende Dev-/Test-Referenzdateninitialisierung, nicht um eine Redesign-Regression in `CharacterCreateView`.

## Korrektur

- `CharacterClassReferenceDataInitializer` lädt ausschließlich die vorhandenen Klassen-INSERTs aus dem gebündelten `import.sql`.
- Die Initialisierung läuft nur in Dev/Test.
- Bei einer nichtleeren Tabelle wird nichts verändert.
- Es gibt keinen Datenbank-Reset, kein Löschen bestehender Daten und keine Frontend-Dummy-Daten.
- `/api/classes` liefert wieder die vorhandenen Klassen; Auswahl und Weiter-Navigation funktionieren.
- Ein Backend-Regressionstest prüft die zehn Klassen in einer leeren Testdatenbank.
- Ein Browser-Regressionstest prüft Laden, Auswahl und Übergang von Schritt 2 zu Schritt 3.

## Agents

- Master-Agent: GPT-5.6 Luna Medium (Analyse und Koordination)
- Analyse-/Implementierungs-Sub-Agent: Leibniz, GPT-5.6 Luna Low
- QA-Sub-Agent: Turing, GPT-5.6 Luna Low

## Geänderte Dateien

- `src/main/java/characterclass/CharacterClassReferenceDataInitializer.java`
- `src/test/java/characterclass/ClassResourceTest.java`
- `tests/js/adventureCharacterViews.test.js`
- `tests/e2e/character-class-loading.spec.js`
- dieser Bericht

## Nachweise

- [Schritt 2 – geladene Klassen](screenshots/CHARACTER-CLASS-LOADING-2026-12-22/after-step-2.png)
- [Schritt 3 – Hintergrundauswahl](screenshots/CHARACTER-CLASS-LOADING-2026-12-22/after-step-3.png)

## Testergebnisse

- Backend: `./mvnw -q -Dtest=ClassResourceTest test` – bestanden
- Frontend-Vertrag: `npx vitest run tests/js/adventureCharacterViews.test.js` – bestanden
- Browser-Regressionsfall: `character-class-loading.spec.js` – bestanden
- `node --check src/main/resources/META-INF/resources/app/views/CharacterCreateView.js` – bestanden
- `git diff --check` – bestanden
- Laufende Dev-H2 nach Hot-Reload: 10 Klassen vorhanden

Die authentifizierte Live-Prüfung mit einem realen Benutzer bleibt separat offen, da keine nutzbaren Zugangsdaten vorlagen. Die Backend-Prüfung verwendet `@TestSecurity`; der Browsernachweis verwendet die tatsächliche Wizard-View mit deterministischen API-Testdaten. Keine Passwörter oder Tokens wurden dokumentiert.

Weitere Wizard-Schritte und Funktionen wurden durch diese Korrektur nicht verändert. Das freigegebene Design und andere Seiten bleiben unverändert.
