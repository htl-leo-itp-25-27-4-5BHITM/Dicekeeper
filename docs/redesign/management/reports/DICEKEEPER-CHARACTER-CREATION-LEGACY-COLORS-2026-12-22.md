# Dicekeeper – Charaktererstellung: Legacy-Farben und Referenzdaten

## Status

REVIEW – persönliche visuelle Freigabe ausstehend.

## Umfang

Die Änderung ist auf die Charaktererstellung (`/character/create?campaignId=:id`) und ihre lokalen/testweisen Referenzdaten begrenzt. Bereits vorhandene globale Legacy-Styles wurden nicht umgefärbt.

## Ursache und Umsetzung

- `renderAbilityGrid()` verwendete für verbleibende Punkte noch `var(--green-accent)`. Dieser Zustand ist jetzt auf das Oak/Bronze-Token begrenzt; ein negativer Punktestand verwendet das Bordeaux-Warn-Token.
- Die lokale H2-Datenbank enthielt nach dem früheren Klassen-Fix zwar Klassen, aber weiterhin keine Hintergründe und Fähigkeiten. Der Initializer befüllte zuvor nur die Klassentabelle und beendete sich bei einer bereits befüllten Klassentabelle.
- Der Initializer prüft nun jede Referenztabelle unabhängig und fügt ausschließlich bei leerer Tabelle die vorhandenen `import.sql`-Datensätze ein. Es werden keine Datensätze gelöscht, zurückgesetzt oder überschrieben; die Logik gilt nur für Development/Test.
- Die Charakter-Wizard-Stile bleiben seitenspezifisch: Pergament, goldene Verzierungen, Bordeaux-Aktionen, Bronze/Oak-Punkte und die vorhandene Bibliotheksillustration bleiben erhalten.

## Referenzdaten-Nachweis

Read-only-Prüfung der laufenden Entwicklungsdatenbank:

- Klassen: 10
- Hintergründe: 1
- Fähigkeiten: 6 (`Strength`, `Dexterity`, `Constitution`, `Intelligence`, `Wisdom`, `Charisma`)

## Verwendete Agents

- Master-Agent: GPT-5.6 Luna Medium
- Implementierung: Beauvoir – GPT-5.6 Luna Low
- QA: Plato – GPT-5.6 Luna Low

## Tests und Browsernachweise

- `./mvnw -q -Dtest=ClassResourceTest test` – bestanden.
- `npx vitest run tests/js/adventureCharacterViews.test.js` – 6/6 bestanden.
- `node --check src/main/resources/META-INF/resources/app/views/CharacterCreateView.js` – bestanden.
- `npx playwright test tests/e2e/character-class-loading.spec.js --reporter=line` – 1/1 bestanden.
- QA-Nachprüfung (Plato, GPT-5.6 Luna Low) – bestanden; die gemeinsame abgeschlossene Wizard-Stufe verwendet nun ebenfalls Gold statt Forest Green.
- Der Browsertest prüft alle vier Schritte, alle 10 Klassen, den Hintergrund, alle 6 Fähigkeiten, den Startwert 27 und die Punkteänderung auf 26.

Screenshots:

- `screenshots/CHARACTER-CLASS-LOADING-2026-12-22/after-step-1.png`
- `screenshots/CHARACTER-CLASS-LOADING-2026-12-22/after-step-2.png`
- `screenshots/CHARACTER-CLASS-LOADING-2026-12-22/after-step-3.png`
- `screenshots/CHARACTER-CLASS-LOADING-2026-12-22/after-step-4.png`
- `screenshots/CHARACTER-CLASS-LOADING-2026-12-22/after-step-4-adjusted.png`

## Offene Punkte

Die Browserprüfung verwendet den vorhandenen lokalen E2E-Test mit deterministischen API-Fixtures. Eine authentifizierte Prüfung gegen einen separaten Live-Backend-Account war in dieser Umgebung nicht verfügbar und bleibt deshalb offen. Die persönliche visuelle Freigabe ist ebenfalls noch ausstehend.
