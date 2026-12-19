# Dicekeeper – Agent Registry

Statuswerte: `PLANNED`, `READY`, `IN_PROGRESS`, `BLOCKED`, `REVIEW`, `APPROVED`, `INTEGRATED`.

Koordinationsaudit 2026-12-16: Die Asset-Runtime ist technisch geprüft (154 gültige WebP-Dateien, 14/14 E-/F-Hashes). Die lokale Auth-/Browser-/Backend-Abnahme ist grün; die dokumentierten Einschränkungen B-02/B-05 und die REVIEW-Status der Welle-3-/QA-Agenten bleiben unverändert.

## Agentenübersicht

| Agent | Zuständigkeit | Status | Abhängigkeiten | Ergebnis |
|---|---|---|---|---|
| 01 | Design System und gemeinsame Komponenten | **APPROVED** | Shared-UI-Review und responsive Contract-Prüfung abgeschlossen; A-Archiv nur eingeschränkt nachvollziehbar | Tokens, gemeinsame UI-Muster, visuelle Shared Components, Contract-Tests |
| 02 | App Shell, Navigation und Layout | **APPROVED** | Implementierung, Fokus-Rückgabe, Shell-Matrix und Regression geprüft | Header, Router-/Shell-Lifecycle, responsive Grundlayout |
| 03 | Startseite und Dashboard | **REVIEW** | Landing-Teilabnahme und Phase-7.2-Dashboard persönlich freigegeben; Profilabnahme sowie der vollständige Agent-03-Scope bleiben offen | Landing, Kampagnenübersicht, Profil, Agent-Skills-Anbindung |
| 04 | Abenteuerverwaltung, Bücher und Charaktere | **REVIEW** | Phase-7.3.1 Kampagnenerstellungsrahmen persönlich freigegeben (`APPROVED`); Phase 7.3.2–7.3.5 gesammelt technisch umgesetzt, 2/2 Management-E2E und 11 Visualzustände grün; persönliche Sammelprüfung und weitere Journey-/Visual-QA offen | Guide, Campaign Create/Detail, Character-Flows und Review |
| 05 | DM-Cockpit, GM-Ansicht und Docking | **REVIEW** | Implementierung vorhanden; Visual-/Live-QA offen | Cockpit, GM, Docking-/Panel-UI ohne Lifecycle-Verlust |
| 06 | Player-Ansicht und gemeinsame Spielansicht | **REVIEW** | Implementierung und echte lokale Zwei-Benutzer-/SSE-Reise geprüft; Mockup-/Produktionsdaten-QA offen | Player und Table, konsistente Live-/read-only Projektionen |
| 07 | Keycloak-Theme | **REVIEW** | Loginseite und Registrierungsbutton persönlich freigegeben; lokaler Renderlauf grün, autorisierte Live-Auslieferung sowie vollständige Recovery-/Verify-/Email-Abnahme offen | Login-/Recovery-/Email-Theme ohne Auth-Flussänderung |
| 08 | QA, Accessibility und Responsive | **REVIEW** | Phase-7-Matrix, 78 Visualzustände, 7/7 Mockupvergleiche, 19/19 relevante Browserprüfungen und lokale Multiplayer-/SSE-Nachweise grün; Screenreader/axe/Live-Abgleich offen | Testmatrix, Regression, Responsive-/A11y-Prüfung, Gate-Bericht |

## Agent 01 – Design System und gemeinsame Komponenten

**Freigabeentscheidung 2026-12-14:** Implementierung ausdrücklich freigegeben. Am 2026-12-15 wurde Agent 01 nach der Nachprüfung der Shared-UI-, Accessibility- und Responsive-Funde wieder auf `APPROVED` gesetzt. Die finale Dateihoheit liegt bei Agent 01. Der Agent-02-Shell-Anteil in `style.css` bleibt als überlappender Review-Beitrag markiert und darf nicht blind überschrieben werden.

**Erlaubt:**

- `src/main/resources/META-INF/resources/app/style.css` exklusiv;
- `src/main/resources/META-INF/resources/app/components/{toast,liveStatus,mapCanvas,mapCropModal}.js` exklusiv für visuelle, semantische und responsive Anpassungen;
- `src/main/resources/META-INF/resources/app/services/diceIcons.js` nur für Markup-/Icon-Verträge, nicht für Würfellogik;
- neue klar abgegrenzte gemeinsame UI-Dateien unter `app/components/ui/`;
- zugehörige Contract-/Unit-Tests nur nach Absprache mit Agent 08 oder als Übergabe-Patch.

**Nicht erlaubt:** Header-/Router-Lifecycle, Views, DM-Workspace-Lifecycle, API-/SSE-/Auth-Logik, Backend, Keycloak-Theme, eigenmächtige neue Produktfunktionen.

**Abhängigkeiten:** verbindliche Tokens/Komponentenspezifikation; Paket B/C/D/E/F/G sind im Runtime-Pfad nutzbar; Paket-A-Source-Archiv und SVG-Symbolsätze bleiben offene Einschränkungen, dürfen den Kern nicht durch unzugängliche Bild-Fallbacks ersetzen.

**Abnahme:** bestehende Map-, LiveStatus-, Crop-, Toast- und Dice-Verträge bleiben erhalten; Fokus, Labels, `aria-live`, Reduced Motion, 44-px-Ziele und 320-px-Reflow werden geprüft; keine unkontrolliert gestreckten Rahmen. `APPROVED` erst nach Handover und QA.

## Agent 02 – App Shell, Navigation und Layout

**Erlaubt:** `index.html`, `app/main.js`, `app/router.js`, `app/components/header.js` sowie ausschließlich Shell-/Navigation-Markup und deren Tests.

**Nicht erlaubt:** `style.css`-Grundsystem, View-Dateien, Live-/Map-/DM-Logik, Auth-/API-Services, Backend, Keycloak-Theme. Styling erfolgt über Agent-01-Verträge; notwendige Tokenergänzungen werden als Übergabe gemeldet.

**Abhängigkeiten:** Agent 01 APPROVED; `renderHeader/initHeader/destroyHeader`, Table-Ausnahme und sichere Hash-Routen dokumentiert.

**Review-Ergebnis 2026-12-15:** `APPROVED` nach 10 Shell-Contract-Tests, 16/93 JavaScript-Tests, 12/12 Browser-E2E, sechs Zielbreiten sowie Drawer-/Fokus-Rückgabeprüfung. Die nachgelagerte Shared-UI-Accessibility-Nachprüfung ist ebenfalls grün. Die spätere CampaignDetail-Layoutkorrektur bleibt als scoped Master-/Agent-01-Integrationspatch innerhalb der bestätigten `style.css`-Dateihoheit und wurde mit der vollständigen Regression sowie der 78er Visual-Matrix geprüft.

**Abnahme:** Header-Polling/Auth-Recovery/Notification-Navigation, Theme Toggle, Profile, responsive Drawer/Focus-Return und Router-Cleanup sind funktional unverändert.

## Agent 03 – Startseite und Dashboard

**Erlaubt:** `views/LandingView.js`, `views/CampaignsView.js`, `views/ProfileView.js`, `components/agentSkills.js`.

**Nicht erlaubt:** Header-Komponente, Router, zentrale CSS-Datei, Campaign-Detail/Create, Character-, GM-, Player- oder Table-Views, Backend/API-Verträge.

**Abhängigkeiten:** Shell und gemeinsame Komponenten; Landing-Mockup 01, Dashboard-Mockup 02; geplante KI-Funktionen dürfen nicht als produktiv dargestellt werden.

**Abnahme:** öffentliche Einstiegspfade, Campaign-Listen/Empty/Error/Delete, Profil/Theme/Logout/Account-Deletion und Agent-Skills-Fallback bleiben erhalten.

## Agent 04 – Abenteuerverwaltung, Bücher und Charaktere

**Erlaubt:** `views/GuideView.js`, `views/CampaignCreateView.js`, `views/CampaignDetailView.js`, `views/CharacterCreateView.js`, `views/CharacterSelectView.js`, `views/CharacterReviewView.js`, `guide/guideContent.js`.

**Nicht erlaubt:** gemeinsame Komponenten, Router/Header, Live-Spiel-Views, Backend, OpenSpec-Features außerhalb des aktuellen Funktionsbestands.

**Abhängigkeiten:** Agent 01+02; Campaign-/Character-/Review-Verträge; Mockup 03 und relevante Assets.

**Abnahme:** Drafts, Upload/Crop/bis zu fünf Maps, Sichtbarkeit/Capacity, Rollen-/Reviewstatus, Edit-Locks, Approve/Reject/Resubmission, Referenzdaten und Notification-Navigation bleiben erhalten.

## Agent 05 – DM-Cockpit, GM und Docking

**Erlaubt:** `views/CockpitView.js`, `views/GMView.js`, `components/dmWorkspace.js`, `services/dmLayout.js`, `dmWorkspace.css` sowie zugehörige DM-Tests.

**Nicht erlaubt:** `mapCanvas.js` intern, `campaignEvents.js`, `liveSnapshots.js`, Backend, Player/Table-Views, zentrale `style.css`-Tokens oder Keycloak.

**Abhängigkeiten:** Agent 01+02; Map-/LiveStatus-Vertrag; Mockup 04.

**Abnahme:** Lobby/Startvoraussetzungen, Map-/Fog-/Marker-/Group-/Undo-Funktionen, Decisions/Votes, Chat/Notizen, Roster/HP/Turn/Dice, Table-Öffnung und alle Docking-Operationen inklusive Persistenz bleiben erhalten.

## Agent 06 – Player und Table

**Erlaubt:** `views/PlayerView.js`, `views/TableView.js` sowie view-spezifische Markup-/Klassenanpassungen und zugehörige Tests.

**Nicht erlaubt:** Map-/Live-Komponenten intern, Campaign-/GM-Views, Header, zentrale Tokens, Backend/API-/SSE-Services.

**Abhängigkeiten:** Agent 01+02; Mockups 05/06; gemeinsame Map-/LiveStatus-Verträge.

**Abnahme:** Player-Desktop/Mobile ohne widersprüchliche Zustände, Character/HP/Party/Turn/Decision/Dice/Notes/Map, lokale Notes sowie Table read-only ohne App-Header und mit Live-Recovery.

## Agent 07 – Keycloak-Theme

**Erlaubt:** `keycloak/themes/dicekeeper-email/**` und theme-spezifische Tests/Validatoren.

**Nicht erlaubt:** App-SPA, Backend, Keycloak-Realm-Konfiguration, Auth-Redirects oder neue Auth-Funktionen.

**Abhängigkeiten:** Mockup 07, Token-/Kontrastvorgaben, bestehende FTL- und Message-Verträge.

**Abnahme:** Login, Registrierung, Reset, Verify, Error/Info, Logout/Recovery und Email-Templates funktionieren in Deutsch/Englisch; kein Text-/Formverlust bei Zoom und Reduced Motion.

## Agent 08 – Qualitätssicherung, Accessibility und Responsive

**Erlaubt:** `tests/**`, `scripts/serve-client.mjs`, testbezogene Konfiguration nach Rücksprache sowie Prüfberichte unter `docs/redesign/management/reports/agent-08-*.md`.

**Nicht erlaubt:** eigenmächtige Produktionsfixes, API-/Backend-Änderungen, Agentenbereiche überschreiben, Designentscheidungen ohne Decision-Log.

**Abhängigkeiten:** implementierte Agenten-Patches, laufbare Testumgebung, geklärte Asset-Gates.

**Abnahme:** Testmatrix für Funktion, A11y, Responsive, Visual und Performance; reproduzierbare Befunde; finaler Gate-Bericht mit `APPROVED` oder konkreten Blockern. Stand 2026-12-16: 101/101 JavaScript-, 25/25 Browser-, 50/50 Maven-Tests, 78 fehler-/überlauffreie Screenshots und lokale Auth-Reise grün; Screenreader/axe, echte Live-/SSE-Zustände und Live-Keycloak bleiben offen, daher `REVIEW`.

## Phase-7.8-Nachtrag – Authentifizierung und Registrierung

Stand 2026-12-17: Die vorgezogene Login-/Registrierungsüberarbeitung ist technisch implementiert und lokal geprüft. B-16 ist durch sechs lokal gebündelte TTF-Dateien gelöst. Agent 07 bleibt `REVIEW`: Theme-Validator, deutscher Registrierungslink, Registrierung, Fehlermeldung, Login/Logout, responsive Browsernachweise und die persönliche Sichtprüfung der Anmeldeseite sind grün; autorisierte Live-Keycloak-Veröffentlichung und vollständige Theme-Abnahme stehen aus. Agent 08 bleibt `REVIEW`, da die Phase-7.8-Auth-Matrix erweitert wurde, ohne die offenen Screenreader-/axe- und produktionsnahen Q-Gates zu schließen.

Persönlicher Freigabestatus 2026-12-17: Die interne Loginseite sowie die lokal geprüfte Keycloak-Anmeldeseite einschließlich Rahmen, Ornamenten, Typografie, Wappen, Maskottchen, Anmeldebutton und Registrierungsbutton sind gestalterisch freigegeben. Diese persönliche Freigabe ersetzt nicht die technische Freigabe des vollständigen Keycloak-Themes: Live-Deployment, Recovery-/Verify-/Email-Ansichten und die offenen Agent-08-Gates bleiben `REVIEW`.

Für die Auth-Abnahme ist `scripts/verify-local-login-registration.mjs` als testbezogenes Artefakt Agent 08 zugeordnet. Die gezielte Ausnahme für `src/main/resources/META-INF/resources/app/style.css` ist ein Master-Integrationspatch im bestehenden Agent-01-Ownerbereich; Token, Landing-Design und Auth-Architektur bleiben unverändert.

## Phase-9.5-QA-Nachtrag 2026-12-19

Der Master-Agent koordiniert in diesem Nachtrag Dependency-Updates, den reproduzierbaren axe-Lauf, CI-Workflow-Korrekturen und den read-only Deployment-Audit. Agent 08 bleibt `REVIEW`: 13 axe-Routen und die lokale Regression sind grün, aber manueller Screenreader, Live-Keycloak/SSE und produktive Datenzustände sind nicht ausführbar beziehungsweise nicht autorisiert. Agent 03–07 behalten ihre bisherigen Statuswerte; keine persönliche Freigabe wurde autonom erteilt.

## Phase-7-Nachtrag – autonome Sammelumsetzung 2026-12-18

Die offene Phase 7 wurde technisch gesammelt bearbeitet. Agent 03 bleibt wegen der noch offenen persönlichen Profilprüfung auf `REVIEW`. Agent 04 bleibt wegen der persönlichen Sammelabnahme von Phase 7.3.2–7.3.5 auf `REVIEW`. Agent 05 und 06 bleiben wegen fehlender persönlicher Visualabnahme sowie nicht produktiv abgenommener Live-/SSE-Zustände auf `REVIEW`. Agent 07 bleibt wegen nicht autorisierter Live-Keycloak-Auslieferung und nicht vollständig persönlich geprüfter Sonderzustände auf `REVIEW`. Agent 08 bleibt wegen Screenreader-/axe-, Live-Keycloak- und produktionsnaher Nachweise auf `REVIEW`.

Nachgewiesen sind: 102/102 JavaScript-Tests, 19/19 relevante Browser-/Accessibility-/Docking-Prüfungen, erfolgreicher Maven-Testlauf, 6/6 Recovery-Theme-Validatoren, 5/5 Realm-Verifier, Account-Deletion-Konfigurationsprüfung, 78 gerenderte Visualzustände ohne Pageerrors oder horizontalen Überlauf sowie die sieben Mockup-Vergleiche. Keine dieser Nachweise ersetzt die persönliche Phase-7.10-Endabnahme.

