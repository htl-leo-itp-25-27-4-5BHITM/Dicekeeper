# Dicekeeper – Charaktererstellung und Charakterauswahl

## Status

REVIEW – persönliche visuelle Freigabe ausstehend.

## Ursachen und Korrekturen

- `CharacterCreateView` erzeugte `#ccStatus` zunächst als leeren sichtbaren Statuscontainer. Er startet jetzt verborgen; die bestehende `showStatus()`-Logik macht ihn bei tatsächlichem Inhalt wieder sichtbar. Fehler- und Hinweismeldungen werden dadurch nicht pauschal ausgeblendet.
- Der Speichervorgang erzeugte zusätzlich einen Info-Toast. Beim Wechsel in den Abschlusszustand blieb dieser Toast kurz sichtbar, obwohl der Inline-Status bereits entfernt war. Info-Toasts werden für den transienten Speichervorgang nicht mehr erzeugt; Fehler-Toasts bleiben erhalten.
- Der Abschlussavatar erbte die alte `.preview-avatar`-Farbe. Er verwendet jetzt das bestehende `--dk-color-royal-gold`-Token mit dunkler Schrift; Größe, Form und Bilddarstellung bleiben unverändert.
- `#csStatus` auf der Charakterauswahl erbte alte Erfolg-/Fehlerfarben. Die Statusmeldungen sind nun seitenspezifisch warm-cremefarben mit Antique-Brass-Rahmen und dunkler Oak-/Ink-Schrift; Fehler bleiben Bordeaux/Rot und eindeutig unterscheidbar.

## Wiederverwendete Tokens

- `--dk-color-royal-gold`
- `--dk-color-antique-brass`
- `--dk-color-dark-ink`
- `--dk-color-oak-wood`
- `--dk-status-danger`

Keine globalen Farbvariablen oder gemeinsamen Seiten außerhalb der beiden betroffenen Views wurden geändert.

## Agents

- Master-Agent: GPT-5.6 Luna Medium
- Implementierung: Pascal – GPT-5.6 Luna Low
- QA: Epicurus – GPT-5.6 Luna Low

## Tests und Browsernachweise

- `node --check src/main/resources/META-INF/resources/app/views/CharacterCreateView.js` – bestanden.
- `npx vitest run tests/js/adventureCharacterViews.test.js` – 6/6 bestanden.
- `npx playwright test tests/e2e/character-class-loading.spec.js tests/e2e/character-completion-status.spec.js --reporter=line` – 2/2 bestanden.
- Charaktererstellung: alle vier Schritte, Speichern, Abschlusszustand, verborgener leerer Status, kein Info-Toast nach Abschluss und goldener Avatar geprüft.
- Charakterauswahl: Charakter auswählen, erfolgreich zur DM-Prüfung einreichen und gut lesbare creme-/goldbraune Bestätigung geprüft.
- Desktop- und mobile Screenshot-Nachweise erstellt.

Screenshots:

- `screenshots/CHARACTER-CLASS-LOADING-2026-12-22/completion-state.png`
- `screenshots/CHARACTER-COMPLETION-STATUS-2026-12-22/submission-success-desktop.png`
- `screenshots/CHARACTER-COMPLETION-STATUS-2026-12-22/submission-success-mobile.png`

## Offene Punkte

Die lokale Browserprüfung verwendet deterministische API-Fixtures. Eine authentifizierte Live-Prüfung gegen einen separaten Backend-Account war in dieser Umgebung nicht verfügbar und bleibt ausdrücklich offen. Die persönliche visuelle Freigabe steht noch aus.
