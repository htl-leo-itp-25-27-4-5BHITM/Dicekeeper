# Dicekeeper – Charaktererstellung: Fokusrahmen

Status: REVIEW

## Ursache

Die gemeinsame Legacy-Regel `input:focus, textarea:focus, select:focus` in
`src/main/resources/META-INF/resources/app/style.css:1761` verwendete
`--accent-focus` (`#38bdf8`) und einen cyanfarbenen `box-shadow`.
Damit konnte der Charakter-Wizard beim Fokus einen grünen/blau-cyanen
Leuchteffekt zeigen.

## Korrektur

Die Regeln für `:focus`, `:focus-visible`, `:hover` und `:active` wurden
ausschließlich unter `.phase7-book-page .character-create-page` ergänzt.
Fokus verwendet nun `--dk-color-antique-brass` (`#a67c38`, goldbraun),
behält eine sichtbare Outline für Tastaturbedienung und deaktiviert dort
Transitions. Gemeinsame Regeln anderer Seiten wurden nicht verändert.

Die scoped Regel deckt Textfelder, Selects, Textareas, Buttons,
Klassenkarten, Hintergrundkarten und Fähigkeitsbuttons ab. Hover und Active
setzen ebenfalls den goldbraunen Rahmen und entfernen grüne Schatten.

## Prüfung

- `node --check` für `CharacterCreateView.js`: bestanden
- `git diff --check`: bestanden
- Playwright `tests/e2e/character-class-loading.spec.js`: 1/1 bestanden
- Textfeld und Dropdown mit aktivem Fokus geprüft
- Klassenkarte, Hintergrundkarte und Fähigkeitsbutton mit aktivem Fokus geprüft
- Fokus-Screenshots: `focused-character-name.png`, `focused-alignment-select.png`
- Die bestehende Prüfung aller vier Wizard-Schritte blieb erfolgreich

Die Browserprüfung verwendet weiterhin die deterministischen Fixtures des
bestehenden E2E-Tests; eine authentifizierte Live-Prüfung wurde nicht ausgeführt.
