# Dicekeeper Tischansicht – warme Spielfläche

Status: **REVIEW**
Datum: 2026-12-21
Branch: `codex/redesign/integration`

## Ursache

Die grüne Fläche wurde nicht nur durch den äußeren `table-map-container` erzeugt. Die gemeinsame `mapCanvas.js` zeichnete bei aktiviertem Fog of War zusätzlich grüne Layer direkt in das Canvas:

- `--fog-base`
- `--fog-cloud-rgb` und `--fog-cloud-dark-rgb`
- grüne Wisp-, Ring-, Speckle- und Blotch-Farben

Eine reine CSS-Änderung am äußeren Container konnte diese tatsächlich sichtbare Canvas-Fläche daher nicht korrigieren.

## Umsetzung

- `TableView` übergibt eine ausschließlich für die Tischansicht gültige warme Braunpalette.
- Die Fog-Basis und alle Fog-Texturen verwenden dort `#2E1C12`, `#422A1C`, `#513522` und abgestimmte braune Nuancen.
- Die Standardpalette von `mapCanvas` für andere Ansichten bleibt unverändert.
- Hochgeladene Karten werden weiterhin direkt per `drawImage` gerendert und nicht gefiltert oder umgefärbt.
- CSS-Regeln bleiben auf `.phase7-table-view` und `.table-map-container` begrenzt.

## Agents

- Master-Agent: GPT-5.6 Luna Medium (Koordination)
- Implementierungs-Sub-Agent: Euclid, GPT-5.6 Luna Low
- QA-Sub-Agent: Parfit, GPT-5.6 Luna Low

## Geänderte Dateien

- `src/main/resources/META-INF/resources/app/components/mapCanvas.js`
- `src/main/resources/META-INF/resources/app/views/TableView.js`
- `src/main/resources/META-INF/resources/app/style.css`
- dieser Bericht

## Browser- und Screenshot-Nachweise

- [Vorher – Tischansicht](screenshots/phase-9-5-technical-2026-12-19/table-1440.png)
- [Nachher – leerer Zustand 1440px](screenshots/TABLE-WARM-SURFACE-2026-12-21/after-empty-1440.png)
- [Nachher – aktive Canvas-Fläche 1440px](screenshots/TABLE-WARM-SURFACE-2026-12-21/after-active-1440.png)
- [Nachher – aktive Ansicht Mobile 390px](screenshots/TABLE-WARM-SURFACE-2026-12-21/after-active-mobile.png)

Geprüft wurden leerer Zustand, Canvas-Ladezustand, aktive Karteninitialisierung und mobile Darstellung. Die authentifizierte Live-Prüfung mit echten Zugangsdaten bleibt offen; die Browsernachweise verwenden die tatsächliche `TableView`-/`mapCanvas`-Implementierung mit deterministischen Testdaten.

## Testergebnisse

- `node --check .../mapCanvas.js` – bestanden
- `node --check .../TableView.js` – bestanden
- Browser-Fixture für leer, aktiv und mobile – bestanden
- Kein horizontaler Überlauf bei 390px
- QA-Sichtprüfung – bestanden, keine offenen Punkte
- `git diff --check` – bestanden

Die Tischansicht bleibt auf **REVIEW** und wartet auf die persönliche visuelle Freigabe. Andere Seiten und das zuletzt freigegebene Cockpit wurden nicht verändert.
