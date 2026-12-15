# Agent 05/06 – Follow-up Review und Implementierung

Stand: 2026-12-15
Status: `REVIEW`

## Prüfgrundlage

Geprüft gegen:

- `docs/redesign/FUNCTIONAL_REQUIREMENTS.md`
- `docs/redesign/COMPONENT_SPECIFICATION.md`
- `docs/redesign/RESPONSIVE_GUIDELINES.md`
- bestehende Live-/Map-/Recovery-Verträge und die vorhandenen Agent-05/06-Handoverberichte

Die Prüfung blieb auf die vereinbarten Dateien begrenzt. Backend-, OpenSpec- und Spiellogikdateien wurden nicht geändert.

## Scope und geänderte Dateien

Agent 05:

- `src/main/resources/META-INF/resources/app/views/CockpitView.js`
- `src/main/resources/META-INF/resources/app/views/GMView.js`

Agent 06:

- `src/main/resources/META-INF/resources/app/views/PlayerView.js`
- `src/main/resources/META-INF/resources/app/views/TableView.js`
- `tests/js/playerTableViews.test.js`

Geprüft, aber in diesem Follow-up nicht geändert:

- `src/main/resources/META-INF/resources/app/components/dmWorkspace.js`
- `src/main/resources/META-INF/resources/app/dmWorkspace.css`

## Behobene, scope-konforme Bugs

### Agent 05 – Cockpit/GM

- Überzählige Cockpit-Container-Schließung entfernt; die semantische `main`-/Content-Struktur bleibt gültig.
- Cockpit-Punktdialog mit Dialog-Landmark, verknüpften Labels und expliziten Button-Typen versehen.
- GM-Fullscreen-Map aktualisiert `aria-hidden` beim Öffnen und Schließen; Toolbar-Aktionen besitzen explizite Button-Typen und zugängliche Namen.
- GM-Markierungs-, Gruppen- und Entscheidungsdialoge mit Dialogsemantik und verknüpften Formularlabels ergänzt.
- Ein initialer oder rekonstruierter Live-Zustand ohne Turn (`-1`/`null`) erzeugt keinen künstlichen aktiven Spieler mehr.
- State-Recovery löscht einen veralteten Turn; ein Turnwechsel wird bei ausschließlich inaktiven Spielern nicht an einen ungültigen Spieler gesendet.
- Eingehende Decision-Titel, Beschreibungen und Ergebnisse werden vor der DOM-Ausgabe escaped.

### Agent 06 – Player/Table

- Player übernimmt Fog-Exploration bei `fog_updated`, Undo und Recovery in einen persistenten View-Zustand; ein Reset löscht beide Canvas-Projektionen. Ein Viewport-Wechsel verliert dadurch keine zuletzt bekannte Exploration.
- Player speichert den zuletzt erhaltenen Fog-Datensatz auch lokal vor dem asynchronen PUT.
- Desktop-/Mobile-Map-Controls werden nur einmal gebunden; wiederholte Responsive-Wechsel vervielfachen Zoom-/Reset-Aktionen nicht.
- Mobile Player-Tabs unterstützen Pfeil-, Home- und End-Navigation zusätzlich zur Pointer-/Tastaturaktivierung.
- Player entfernt einen veralteten Turn-Banner-Zustand bei autoritativem Reset.
- Table zeigt den zuletzt gespeicherten Wurf bereits nach Reload und nach Recovery; ein Reset blendet ihn aus.
- Table synchronisiert Fog-Exploration bei Recovery, Undo und `fog_updated`, ohne einen Schreibpfad einzuführen.
- Table übernimmt `-1`/`null` als „kein aktiver Turn“ und wählt keinen Spieler automatisch aus.
- Table-Wurfwerte und Dice-Typ werden defensiv escaped/normalisiert.

## Funktionserhalt geprüft

- DM-Docking, Tabs, Floating, Resize, Close/Restore, Presets, Persistenz und verbundene Live-DOM-/Canvas-Instanzen bleiben unverändert.
- Player-Fog-Exploration-`PUT` bleibt erhalten.
- Table bleibt headerlos, read-only und ohne POST/PUT/PATCH/DELETE-Aufruf.
- Map-Canvas bleibt zentraler Renderer; GM bleibt editierbar, Player/Table bleiben read-only.
- Keine Backend/API-Datei und keine fremde Datei wurde durch dieses Follow-up überschrieben.

## Testnachweise

- `npm run test:js`: 18 Testdateien, 101/101 bestanden.
- `npm run test:browser`: 16/16 bestanden.
- Fokussiert: `tests/js/dmWorkspace.test.js` und `tests/js/playerTableViews.test.js`: 11/11 bestanden.
- Fokussiert: DM-Workspace- und Redesign-E2E: 8/8 bestanden.
- `node --check` für die vier geänderten JavaScript-Views sowie den unveränderten Workspace: bestanden.
- `git diff --check`: bestanden.

## Offene Nachweise und Abnahme

Der Status bleibt `REVIEW`, weil folgende Nachweise in dieser Umgebung nicht authentifiziert bzw. visuell gegen Live-Daten durchgeführt wurden:

- vollständige Keycloak-authentifizierte Player-/Table-/GM-Journeys mit echtem SSE und Recovery;
- echter Fog-Exploration-Write/Reset-Flow mit laufender Kampagne;
- visueller Mockup-Abgleich von Cockpit, GM-Docking, Player-Desktop/Mobile und Table bei den Zielbreiten;
- echter Browser-Render des Table-Displays mit Live-Map, HP, Turn und letztem Wurf.

Zusätzliche Vertragsabhängigkeit: Das vorhandene Backend setzt beim Deaktivieren eines
Spielers den gespeicherten Turn nicht selbst zurück. Das Frontend wählt in diesem Fall
keinen inaktiven Spieler neu aus und sendet keinen ungültigen Turn, kann den bereits
serverseitig gespeicherten alten Turn aber ohne einen Backend-Vertragsfix nicht löschen.
Dieser Punkt bleibt außerhalb des freigegebenen Agent-05/06-Scopes.

Die vorhandenen automatisierten Gates rechtfertigen deshalb keine `APPROVED`-Freigabe für Agent 05 oder Agent 06.
