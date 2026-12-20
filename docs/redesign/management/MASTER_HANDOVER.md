# Dicekeeper – Master-Agent Übergabe

Stand: 2026-12-20
Übergabestatus: Projektübernahme durch Master-Agent 2.0 abgeschlossen. KOR-01.1 wartet auf den separaten Auftrag.

## 1. Aktueller Projektstand und abgeschlossene Phasen

Die Planungs- und Integrationsdokumentation liegt vollständig unter `docs/redesign/management/`. Die kontrollierte Redesign-Baseline und die Implementierungswellen sind dokumentiert.

- Welle 1 – Design System: technisch abgeschlossen, Agent 01 `APPROVED`.
- Welle 2 – App Shell/Navigation: technisch abgeschlossen, Agent 02 `APPROVED`.
- Welle 3 – Seiten/Keycloak: technisch umgesetzt, Agenten 03–07 bleiben `REVIEW`.
- Welle 4 – QA: umfangreiche lokale Nachweise vorhanden, Agent 08 bleibt `REVIEW`.
- Welle 5 – Integration/finale Abnahme: nicht abgeschlossen; kein Merge nach `main` und kein produktives Deployment.
- Phase 8/9: technische Release- und QA-Arbeiten vorbereitet; persönliche Gesamtprüfung und Live-Gates offen.

Persönlich freigegeben sind Phase 7.1 (Landing), Phase 7.2 (Dashboard), Phase 7.3.1 (Kampagnenerstellung/Formularrahmen) und Phase 7.8 (interne Loginseite sowie lokal geprüfte Keycloak-Anmeldeseite einschließlich Registrierungsbutton). Diese Freigaben schützen die Gestaltung, ersetzen aber keine technischen oder produktiven Gates.

## 2. Verbindliches Designkonzept und Design-System

Verbindliche Leitdokumente:

- `docs/redesign/DESIGN_VISION.md`
- `docs/redesign/DESIGN_SYSTEM.md`
- `docs/redesign/DESIGN_TOKENS.md`
- `docs/redesign/COMPONENT_SPECIFICATION.md`
- `docs/redesign/ANIMATION_GUIDELINES.md`
- `docs/redesign/RESPONSIVE_GUIDELINES.md`
- `docs/redesign/MASCOT_GUIDELINES.md`
- `docs/redesign/FUNCTIONAL_REQUIREMENTS.md`

Gestaltungsidentität: Abenteuerbuch 44 %, Drachenkönigreich 26 %, Taverne 30 %, Verzierungsgrad 83/100, Helligkeit 76/100. Verbindlich sind Cinzel Decorative, Almendra und Alegreya, warme Holz-/Leder-/Pergament-/Gold-/Burgundertöne, statische dekorative Drachen, sichtbare Fokuszustände, Reduced Motion und keine unbeabsichtigten mintgrünen Legacy-Akzente. Der persönlich freigegebene CSS-Doppelrahmen aus Phase 7.3.1 ist die Referenz für vergleichbare Formulare.

## 3. Mockups und Asset-Pakete

- Mockups: `docs/redesign/mockup/01-landing-page.png` bis `07-login.png`.
- Asset-Quellen: `docs/redesign/source-assets/paket-b/` bis `paket-g/`.
- Runtime-Assets: `src/main/resources/META-INF/resources/assets/dicekeeper/`.
- Paket-A-Originalquellen und semantische SVG-Symbolsätze fehlen weiterhin; freigegebene HTML/CSS/Text-Fallbacks sind zu verwenden.
- Asset-Audit: 154 gültige Runtime-WebP-Dateien, E-/F-Staging-Kopien hashgleich nachgewiesen.

## 4. Persönlich freigegebene und offene Seiten

Freigegeben: Landing, Dashboard, Kampagnenerstellung/Formularrahmen und Login-/lokale Keycloak-Anmeldeseite gemäß Abschnitt 1.

Offen auf `REVIEW`: Abenteuerführer, Profil, Kampagnen-Detail/Bearbeitung/Spielerverwaltung/Dialoge, DM-Cockpit, GM-/Docking-Ansicht, Player-/Table-Ansicht, gemeinsame Spielansicht, weitere Keycloak-Sonderzustände sowie die zentrale responsive und technische Gesamtprüfung. Keine dieser Ansichten darf als persönlich freigegeben bezeichnet werden.

## 5. Agenten und Arbeitspakete

| Agent | Bereich | Status |
|---|---|---|
| 01 | Design System/shared components | `APPROVED` |
| 02 | App Shell/Navigation/Layout | `APPROVED` |
| 03 | Landing/Dashboard/Profil | `REVIEW` |
| 04 | Abenteuerverwaltung/Bücher/Charaktere | `REVIEW` |
| 05 | DM-Cockpit/GM/Docking | `REVIEW` |
| 06 | Player/Table/shared game view | `REVIEW` |
| 07 | Keycloak-Theme | `REVIEW` |
| 08 | QA/Accessibility/Responsive | `REVIEW` |

Verbindliche Dateigrenzen stehen in `AGENT_REGISTRY.md` und `FILE_OWNERSHIP.md`.

## 6. Git-Branch und relevante Commits

- Branch: `codex/redesign/integration`
- Übernommener Stand: `bec8a10` (`handover(redesign): secure KOR-02 and transfer project context`). Bei der Übernahme zeigten lokaler HEAD und Remote-Branch auf diesen Commit.
- Bei der Übernahme lagen 25 unabhängige Änderungen an verfolgten Dateien und fünf unversionierte Einträge vor. Der Index war leer, und alle von `bec8a10` betroffenen Pfade waren sauber.
- Relevante Historie: `58b33a1` Phase-7-Umsetzung, `3238d0c` Phase-8-Kandidat, `fd56620` Phase-9.5-QA, `da7416e` Release-Härtung, `624647a` Release-QA-Dokumentation, `0020743` Phase 9.4.1.
- Kein Merge nach `main`; kein produktives Deployment.

## 7. KOR-02-Änderungen im Übergabecommit

Der gepushte Commit `bec8a10` sichert neben dieser Übergabedatei die folgenden KOR-02-Änderungen:

- `src/main/resources/META-INF/resources/app/style.css`
- `src/main/resources/META-INF/resources/app/views/LandingView.js`
- `tests/e2e/redesign-pages.spec.js`
- `scripts/verify-landing-scroll-flow.mjs`
- `docs/redesign/management/reports/phase-9-4-1-kor-02-scroll-correction-2026-12-20.md`
- `docs/redesign/management/reports/phase-9-4-1-visual-corrections-2026-12-20.md`
- `docs/redesign/management/{PROGRESS,TASK_BOARD,BLOCKERS,DECISION_LOG}.md`
- `docs/redesign/management/reports/screenshots/phase-9-4-1-landing-scroll-2026-12-20/`

Die Änderungen beheben die CSS-Spezifitätsursache, halten den Pfeil im regulären Flexfluss, reservieren mindestens 24 px sichtbaren Randabstand, machen ihn zu einem fokussierbaren 44×44-px-Button und scrollen zur Folgesektion. Die persönliche Sichtprüfung bleibt offen.

## 8. KOR-01 bis KOR-04

| Korrektur | Status | Nachweis/Rest |
|---|---|---|
| KOR-01 Abenteuerführer | `REVIEW` | Icons/Linklabels technisch nachgeschärft; visuelle Abweichungen wie in der persönlichen Prüfung sichtbar, keine Freigabe |
| KOR-02 Landing Scroll-Pfeil | `REVIEW` | 7/7 echte Browser-/Zoomzustände und Klickinteraktionen bestanden; persönliche Sichtprüfung steht aus |
| KOR-03 Keycloak | `REVIEW` | lokaler Login-/Registrierungs-/Responsive-Nachweis grün; Live-Theme und Sonderzustände offen |
| KOR-04 Dashboard | `REVIEW` | authentifizierte Responsive-Screenshots und Karten-/Badge-Nachweis vorhanden; persönliche Abnahme offen |

## 9. Testergebnisse und offene Blocker

Nachgewiesen:

- JavaScript: 18 Testdateien, 102/102 bestanden.
- Playwright: zuletzt 33/33 bestanden, inklusive KOR-02-E2E-Vertrag.
- Axe: 13 Routen, 0 Violations; 18 `incomplete`-Befunde bleiben manuell zu bewerten.
- KOR-02: 7/7 Viewport-/Zoomzustände, kein horizontaler Überlauf, Buttongruppenabstand mindestens 28,99 px, sichtbarer Hero-Randabstand mindestens 26,05 px.
- Lokaler Auth-Flow, Keycloak-Theme-Contract, Dashboard-/Guide-Screenshots und lokale Dienste wurden geprüft.

Offene Blocker: manueller NVDA-Screenreader-Test, produktives OIDC/SSE/Multiplayer, Live-Keycloak-Auslieferung, autorisierter LeoCloud/Kubernetes-Zugriff, produktiver Deployment-/Rollback-Test, verbleibende Asset-/SVG-Einschränkungen, persönliche visuelle Endabnahme und ggf. Default-Branch-Dependabot-Refresh. Details: `BLOCKERS.md`, `QUALITY_GATES.md`.

## 10. Lokale Entwicklungsumgebung

Der QA-Agent hat bei der Übernahme App, `/q/health` und Keycloak-Discovery mit jeweils HTTP 200 geprüft. Quarkus meldete `UP`, der PostgreSQL-Container war `healthy`, der Keycloak-Container lief. Unter Ubuntu 26.04 in WSL waren Java 21, Maven Wrapper 3.9.11, Node 22 und Playwright 1.63.0 verfügbar. Chromium startete headless. Der Übernahmecheck umfasste die Dienst- und Werkzeugbereitschaft. Login, vollständige Testsuiten und visuelle Prüfung wurden dabei nicht wiederholt.

Aus PowerShell im Repository starten:

```powershell
.\scripts\start-local-stack.ps1
```

Der Stack verwendet vorhandene Container und startet Quarkus Dev mit H2, Frontend und SSE:

- App: `http://localhost:8080/`
- Dashboard nach Login: `http://localhost:8080/#/campaigns`
- Keycloak: `http://localhost:8180/`
- PostgreSQL: Container `postgres`
- Keycloak: Container `dicekeeper-local-keycloak`

Der lokale Testbenutzer ist `redesign-test`; Passwörter und Admin-Secrets werden nicht in Repository-Dokumente geschrieben. Für Auth-Nachweise sind die Umgebungsvariablen aus `scripts/verify-local-login-registration.mjs` zu verwenden.

## 11. Verbindliche nächste Schritte

1. Nach separatem Auftrag KOR-01.1 am öffentlichen Abenteuerbuch (`/#/guide`) beginnen. Bis dahin steht KOR-01 auf `REVIEW`.
2. KOR-02 am freigegebenen Landing-Hero, KOR-03 in Keycloak und KOR-04 in der Kampagnenübersicht persönlich prüfen. Alle drei stehen auf `REVIEW`.
3. Offene Q3–Q6-Gates nur mit tatsächlichen Nachweisen schließen. Für Live-/Screenreader-/Deployment-Gates sind passende Umgebungen und autorisierte Zugänge erforderlich.
4. Erst nach persönlicher Gesamtfreigabe Merge/Deployment vorbereiten.

## 12. Regeln für zukünftige Subagenten-Koordination

- Vor Arbeitsbeginn diese Datei, `AGENT_REGISTRY.md`, `FILE_OWNERSHIP.md`, `BLOCKERS.md` und die relevanten Designquellen lesen.
- Pro Subagent einen klaren Datei-Scope, eine Abhängigkeit, ein erwartetes Ergebnis und messbare Abnahmekriterien festlegen.
- Gemeinsame Dateien niemals parallel unkoordiniert bearbeiten; `style.css` hat Agent 01 als finalen Owner, Master-Integrationspatches müssen dokumentiert werden.
- Nur eigene Dateien stagen; unabhängige Dirty-Worktree-Änderungen weder überschreiben noch mitcommitten.
- Keine destruktiven Git-Befehle, keine API-/Backend-/Spiellogik-/Auth-Änderungen ohne ausdrücklichen Scope.
- `APPROVED` nur nach abgeschlossener Implementierung, reproduzierbarer Prüfung und erfüllten Abhängigkeiten; persönliche Designfreigabe niemals autonom vergeben.
- Subagenten kommunizieren ausschließlich über Repository-Berichte, Statusdateien und gezielte Handover-Dokumente.
- Jede Übergabe nennt aktuelle Commits, offene Blocker, Testbefunde, nicht ausgeführte Tests und den exakten nächsten Schritt.

### Vorbereitung für KOR-01.1

1. Der Design-Agent gleicht nach Auftrag den konkreten Befund mit Design-System, passenden Referenzen und dem bestehenden [Browser-Nachweis](reports/phase-9-4-1-visual-review.html) ab. Sein Ergebnis sind prüfbare Gestaltungsvorgaben für die betroffenen Zustände der Guide-Seite.
2. Der Frontend-Agent übernimmt im Bereich von Agent 04 `views/GuideView.js` und bei Bedarf `guide/guideContent.js`. Falls CSS-Änderungen nötig sind, koordiniert Agent 01 die Bearbeitung von `app/style.css`.
3. Der QA-Agent prüft im Bereich von Agent 08 die betroffenen bestehenden Funktionen, Tastaturbedienung und Reflow. Der Visual-Review-Agent beurteilt tatsächliche Vorher-/Nachher-Browseraufnahmen bei den vereinbarten Desktop- und Mobilgrößen auf Überlappungen, Anschnitte, Typografie, Kontrast und Referenztreue.
4. Der Master-Agent führt die Befunde zusammen und bereitet die persönliche Freigabe vor. Der Keycloak-Agent gehört zum KOR-03-Scope.
