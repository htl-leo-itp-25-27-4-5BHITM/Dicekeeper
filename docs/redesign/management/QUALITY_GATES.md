# Dicekeeper – Quality Gates

## Gate-Übersicht

| Gate | Prüffrage | Evidence | Freigabe durch |
|---|---|---|---|
| Q0 Scope | Sind Funktion, API, Auth und Ownership unverändert begrenzt? | Diff-/Ownership-Check | Master-Agent |
| Q1 Shared UI | Sind Tokens, gemeinsame Komponenten und Zustände konsistent? | Unit-/Contract-Tests, Story-/Route-Screens | Agent 01 + Master |
| Q2 Functional | Sind alle bestehenden Journeys intakt? | `npm run test:js`, Playwright und relevante Smoke-Flows | Owner + Agent 08 |
| Q3 Accessibility | Sind Fokus, Namen, Live-Status, Kontrast, Zoom und Reduced Motion geprüft? | Keyboard-/Screenreader-nahe Checks, axe falls verfügbar, Befundliste | Agent 08 |
| Q4 Responsive | Sind 320, 480, 768, 1024, 1440 und 1920 px gleichwertig nutzbar? | Screenshots/Manual Matrix, GM/Player/Table-Fallbacks | Agent 08 |
| Q5 Visual/Assets | Stimmen Mockups, Crops, Overlays, `alt`/`aria-hidden` und Runtime-Pfade? | Visual Review, Asset-Pfadprüfung | Master + Agent 08 |
| Q6 Integration | Ist der zusammengeführte Stand regressionsfrei? | Full suite, Diff, Smoke, E2E, finale Abnahme | Master-Agent |

## Fachliche Mindestchecks

- Keycloak Login/Logout/Recovery, sichere `next`-Route und Account-Deletion-Resume.
- Campaign Create/Edit/Delete, Sichtbarkeit, Capacity, Draft, Maps/Crop/Fallback.
- Character Create/Edit/Select/Review mit `NONE/PENDING/APPROVED/REJECTED`, Lock und Resubmission.
- DM Cockpit und GM: Map, Fog, Marker/Groups/Split/Undo, Decisions/Votes, HP/Turn/Active, Dice, Table-Link.
- Player: Character, HP/Party/Turn, Decisions, Dice/manual result, Map/Fog, lokale Notes, Recovery.
- Table: read-only, Map, Reihenfolge, HP, Turn, letzter Wurf, LiveStatus, kein globaler App-Header.
- Header: Notifications, Polling-Cleanup, Theme Toggle, Profile und Drawer-Fokus.

## Accessibility-Mindestchecks

- Browser-Zoom ist nicht künstlich blockiert; `maximum-scale=1.0`/`user-scalable=no` wird nur nach expliziter Entscheidung verändert.
- Interaktive Ziele mindestens 44 × 44 px, sichtbarer `focus-visible`-Ring.
- Icon-/Emoji-Controls haben zugängliche Namen; `title` allein genügt nicht.
- Dialoge besitzen Label/Description, Fokusfalle und Fokus-Rückgabe.
- Live-/Recovery-Zustände sind textlich und über `aria-live` erreichbar.
- Farbe und Bewegung sind nie alleinige Statuskanäle.
- `prefers-reduced-motion` reduziert Würfel, Siegel, Drawer, Pulse und Drachenbewegung auf verständliche statische Zustände.

## Performance-Mindestchecks

- Keine vollständigen Panel-Re-Renders bei jedem SSE-Event.
- DM-DOM-Subtrees und Canvas-Instanzen bleiben beim Docking verbunden.
- Animationen bevorzugen `transform`/`opacity`; große Hintergründe werden nicht pro Frame bewegt.
- Hintergrundbilder und Ornamente blockieren keine Interaktion und werden auf Mobile reduziert.

## Abnahmestatus

Alle Gates sind in der Planungsphase `PLANNED`, außer Q0: Die Scope-Regeln sind dokumentiert, die Implementierung aber noch nicht geprüft. Kein Gate ist derzeit final `APPROVED`.

