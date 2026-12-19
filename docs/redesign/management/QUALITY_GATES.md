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

Stand: 2026-12-16.

| Gate | Status | Nachweis / Restarbeit |
|---|---|---|
| Q0 Scope | APPROVED | Kontrollierte Baseline; unabhängige Dirty-Dateien ausgeschlossen |
| Q1 Shared UI | APPROVED | Agent-01-Handover, 93 Contract-/Unit-Tests, Map-/Crop-/Mascot-/Reduced-Motion-Nachprüfung grün |
| Q2 Functional | REVIEW | 18 Testdateien/101 JavaScript-Tests, 50/50 Maven-Backend-Tests, 25/25 Browser-E2E, lokaler Quarkus-HTTP-Smoke, Frontend-Smoke, lokale Login-/Logout-Reise und echte lokale Zwei-Benutzer-/SSE-Reise grün; Produktionsdaten-/Recovery-Abnahme folgt |
| Q3 Accessibility | REVIEW | 13/13 repräsentative Routen bestehen DOM- und nativen Chromium-AX-Landmark-/Control-/Label-/Alt-/Dialog-Audit ohne Pageerrors; Keyboard-/Fokusverträge, Reduced Motion und 6/7 Kern-Tokenpaare mit AA-Kontrast sind geprüft. Antique Brass ist mit 3,91:1 auf Kanten/Ornamente begrenzt. Echter Screenreader-/axe-Lauf, Kontrastprüfung auf Bild-/Overlayflächen und Live-Keycloak-Zustände bleiben offen |
| Q4 Responsive | REVIEW | 78 reproduzierbare Screenshots für 13 Routen bei sechs Breiten, 78/78 ohne `scrollWidth`-Überlauf; kritische Rollensichten und plattformstabile Icon-Fallbacks nachgeprüft; Touch-/Dialog- und echte Datenzustände fehlen |
| Q5 Visual/Assets | REVIEW | 7/7 direkte Mockup-/Implementierungsvergleiche dokumentiert; 154 Runtime-WebP-Header, 14/14 E-/F-Hashes, 14/14 Redesign-Dokumente und 78 lokale Screenshots geprüft. Live-Keycloak liefert weiterhin älteres CSS ohne `login-daylight.webp`; Buch-/Artwork-Gaps, vollständiger Overlay-Abgleich und semantische SVG-Sätze bleiben offen |
| Q6 Integration | REVIEW | Code-/Dokumentationsstand auf Integrationsbranch gepusht; lokale Gesamtregression und Multiplayer-/SSE-Abnahme grün. Finale Freigabe wartet auf Q3/Q5, Live-Keycloak, Dependency-Owner und autorisierten Merge in einen Deployment-Triggerbranch |

## Phase-7-Nachtrag 2026-12-18

Die Sammelumsetzung hat die technischen Nachweise für Q2–Q6 erweitert, ohne persönliche oder produktive Abnahmen vorwegzunehmen:

| Gate | Aktueller technischer Nachweis | Reststatus |
|---|---|---|
| Q2 Functional | 102/102 JavaScript, 19/19 relevante Browser-/Docking-/Accessibility-Prüfungen, Maven-Testlauf, lokale Auth-/Recovery-Validatoren und vorhandene lokale Multiplayer-/SSE-Nachweise grün | `REVIEW` – produktionsnahe Journeys bleiben offen |
| Q3 Accessibility | DOM-/Chromium-AX-Nachweise, Labels, Fokus-/Reduced-Motion-Regeln und Kontrasttoken geprüft | `REVIEW` – echter Screenreader-/axe-Lauf und Live-Keycloak-Zustände offen |
| Q4 Responsive | 78 gerenderte Zustände auf 320/480/768/1024/1440/1920 px, 0 Pageerrors, 0 horizontale Überläufe | `REVIEW` – persönliche Touch-/Dialogprüfung offen |
| Q5 Visual/Assets | Sieben Mockupvergleiche, vorhandene Runtime-Assets und zentrale Nahzustände dokumentiert | `REVIEW` – persönliche Endprüfung, vollständiger Overlayabgleich und Live-Theme offen |
| Q6 Integration | Geschützter Integrationsbranch, kontrollierte Dateiauswahl und zentraler Report/Galerie erstellt | `REVIEW` – Live-/Deployment-/Dependency-Gates und Phase 7.10 offen |

Die Statuswerte der Agenten 03–08 bleiben deshalb `REVIEW`. `APPROVED` oder `INTEGRATED` wird für keinen noch nicht persönlich und technisch vollständig abgenommenen Bereich gesetzt.

## Phase-8-Nachtrag 2026-12-19

| Gate | Phase-8-Ergebnis | Status |
|---|---|---|
| Q2 Functional | 102/102 JavaScript, 32/32 Browser seriell, Maven/Quarkus und Theme-/Realm-Validatoren bestanden | `REVIEW` wegen fehlender produktiver OIDC-/SSE-Abnahme |
| Q3 Accessibility | Browsernahe Landmark-/Control-/Label-/Dialog-/Focus-/Reduced-Motion-Verträge bestehen | `REVIEW` wegen fehlendem echtem Screenreader-/axe-Lauf |
| Q4 Responsive | 78 Phase-7-Visualzustände ohne Überlauf; zusätzliche Browser-Suite seriell grün | `REVIEW` wegen persönlicher Realgerät-/Touchprüfung |
| Q5 Visual/Assets | Legacy-4,4-MB-Hintergrundanforderung entfernt; verwendete Assets und Galerie dokumentiert | `REVIEW` wegen persönlicher Gesamtprüfung |
| Q6 Integration | Release-Build, Dockerfile-Härtung und Quality-Workflow ergänzt; kein Produktivdeployment | `REVIEW` bis Phase 9 und autorisierten Release-Gates |

## Phase-9.5-Nachtrag 2026-12-19

| Gate | Technischer Nachweis | Status |
|---|---|---|
| Q2 Functional | 102/102 JavaScript, 32/32 Browser seriell, Maven-Test, Theme-/Realm-Validatoren und kontrollierte Rollen-/Docking-/Live-Session-Nachweise grün | `REVIEW` wegen fehlender produktionsnaher OIDC-/SSE-Abnahme |
| Q3 Accessibility | 13 axe-Routen ohne Violations; Fokus/Inert, interaktive Gruppen, Scrollregionen und Kontrastbefunde korrigiert | `REVIEW` wegen nicht ausführbarem manuellem Screenreader-Test und fehlender vollständiger Bildhintergrundmessung |
| Q4 Responsive | Frische 78er Screenshot-Matrix, 0 Pageerrors, 0 horizontale Überläufe | `REVIEW` wegen fehlender manueller Realgerät-/Touchabnahme |
| Q5 Visual/Assets | Galerie aktualisiert; keine grundlegende Designänderung; technische Route-/Viewport-Nachweise erneuert | `REVIEW` wegen persönlicher Gesamtprüfung und Live-Theme-Unterschied |
| Q6 Integration | Quality-Workflow korrigiert; Remote-Run 50485433178 mit Frontend, Backend, Releasepaket und beiden Container-Builds grün; Deployment-Manifeste statisch validiert | `REVIEW` bis Live-/Deployment-Gates und persönliche Phase-9-Abnahme erfüllt sind |

Die automatisierten Nachweise begründen keine persönliche Designfreigabe. Kein noch offener Bereich wird auf `APPROVED` oder `INTEGRATED` gesetzt.

