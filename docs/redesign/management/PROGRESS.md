# Dicekeeper – Progress

Stand: 2026-12-15, Implementierungskoordination.

Nachtrag 2026-12-16: Der technische Asset-Audit bestätigt 154 gültige Runtime-WebP-Dateien, 14/14 hashgleiche E-/F-Staging-Kopien und 14/14 vorhandene verbindliche Redesign-Dokumente. Der Nachweis steht unter `reports/master-asset-validation-2026-12-16.md`.

## Abgeschlossen

- Alle 14 angeforderten Redesign-Markdown-Dokumente gefunden und in die Planung einbezogen.
- Sieben freigegebene Mockups unter `docs/redesign/mockup/` visuell und strukturell geprüft.
- Asset-Pakete A–G, Runtime-Pfad `src/main/resources/META-INF/resources/assets/dicekeeper/` und Staging-Pfad `assets/dicekeeper/` abgeglichen.
- Frontend-Architektur, Routen, gemeinsame Komponenten, Services und Tests inventarisiert.
- Keycloak-Theme und vorhandene FTL-/CSS-Struktur inventarisiert.
- OpenSpec-Baseline, aktive Changes und `.agents/skills/` als Planungsbestand geprüft.
- Keine `AGENTS.md` gefunden.
- Dreizehn Management-/Koordinationsdateien unter `docs/redesign/management/` erstellt.
- Historischer Agent-02-Handover war wegen fehlender Agent-01-Abnahme `BLOCKED`; dieser Blocker ist nach der QA-Nachprüfung aufgelöst.
- Baseline-Snapshot unter `BASELINE_SNAPSHOT_2026-12-14.md` erstellt; kontrollierter Integrationsbranch mit `a1c46fc` aufgebaut, unabhängige Worktree-Änderungen bleiben bewusst unberührt.
- Paket F und die sechs Paket-E-Varianten hashgleich in den Runtime-Pfad kopiert; Staging-Quellen bleiben erhalten.
- Statische Agent-01-/Agent-02-Syntaxprüfungen, Shared-UI-Import und `git diff --check` erfolgreich.
- Linux-Node-Testumgebung repariert: optionale Abhängigkeiten installiert, Playwright-Chromium bereitgestellt und Testaufrufe auf direkte Node-Einstiege umgestellt.
- Shared-UI-Contract-Tests ergänzt: 13 Vitest-Dateien/79 Tests grün; Browser-Smoke 1/1 und vollständige Browser-Suite 12/12 grün.
- Agent-01-Gate abgeschlossen: 44-px-Touchziele, 320/480/768/1024/1440/1920 px ohne Überlauf, Reduced Motion und Fokus-/Dialogverträge geprüft; Compact-Button auf 44 px korrigiert.
- Agent-02-Shell-Gate abgeschlossen: 10 Shell-Contract-Tests, authentifizierte Header-Matrix bei sechs Zielbreiten, Drawer-Fokus-Rückgabe und 12/12 Browser-E2E grün.
- Agent-03-Seitenreview: Landing-Asset, Campaigns-/Profile-Shared-UI, sichere Profilfelder, Tastatur-Profilbild und sechsbreitige Campaigns-/Profile-Matrix grün.
- Agent-03-Tokenbereinigung: Landing-, Campaigns- und Profile-Views verwenden für die nachgezogenen Oberflächen Klassen und Design-Tokens statt Inline-Präsentationsstyles.
- Agent-04-Follow-up: Guide-/Campaign-/Character-Fokus, Fehlerzustände und Dialogverträge nachgebessert; 5/5 Scoped-Tests grün.
- Agent-07-Follow-up: Theme-Validator um Login-/Email-/Account-Deletion-Verträge erweitert; Live-Keycloak-Render zeigt noch einen älteren ausgelieferten CSS-Stand.
- Master-Route-Matrix: Campaign-/Character-/Cockpit-/GM-/Player-/Table-Routen bei sechs Zielbreiten als kontrollierte Browser-Fixture geprüft; 22/22 Browser-E2E grün.
- Master-Visual-Patch: Welle-3-Flächen in der finalen `style.css` auf Holz/Pergament/Leder-, Typografie-, Fokus- und Touch-Token konvergiert; keine API-/DOM-/Spiellogik geändert.
- Master-Visual-/Responsive-Nachweis: 78 Screenshots für 13 Routen bei sechs Zielbreiten ohne Pageerrors oder horizontalen Überlauf erzeugt; echte Dashboard-/Guide-Responsive-Befunde wurden behoben und durch zusätzliche Browser-Geometrieprüfungen abgesichert.
- CampaignDetail-Follow-up: Der visuelle Desktop-Befund durch den weiterverwendeten `dk-loader`-Flex-Container wurde in der scoped Design-System-Schicht behoben; der Spielerblock wird auf 320/480 px zweizeilig und ohne abgeschnittene Aktionen gerendert. Die erneute Matrix bestätigt 78/78 fehlerfreie, überlauffreie Screenshots.
- Visual-Convergence-Follow-up: Legacy-violette Charakter-/Profilaktionen wurden auf die freigegebenen Gold-, Grün- und Rot-Tokens zurückgeführt; Cockpit-Header, Kartenwerkzeuge und Review-Aktionen sind auf 320 px gestapelt bzw. gerastert. Ein gezielter Browservertrag für diese Regeln ist grün; die erneute 78er-Matrix bleibt fehler- und überlauffrei.
- Kampagnen-Sichtbarkeit: Der aktive Public-/Private-Schalter in Create und Detail verwendet nun ebenfalls den freigegebenen Gold-Aktionstoken; der Compact-Browservertrag deckt den Selector ab.
- Security-Nachtrag: `npm audit --omit=dev` meldet keine Produktionsrisiken; der vollständige Audit findet jedoch zwei moderate Vitest-/`@vitest/mocker`-Advisories und ein transitive `ws`-High-Risiko. Wegen unabhängiger Lockfile-Änderungen wurde keine automatische Dependency-Reparatur ausgeführt; B-12 ist dokumentiert.
- Backend-Regression: Der Repository-Maven-Wrapper lief mit Java 21 erfolgreich; 50/50 Quarkus-/JUnit-Tests bestanden im H2-Testprofil. Der Nachweis erweitert Q2, ersetzt aber keine produktionsnahe Auth-/SSE-Journey.
- Lokaler HTTP-Smoke: Quarkus-Testprofil lieferte `/q/health` und `/` mit HTTP 200 sowie das Landing-Asset mit HTTP 200; der Prozess wurde nach dem read-only Nachweis beendet.
- Master-Accessibility-Routen-Audit: 13/13 repräsentative Routen bestehen den DOM-/Semantik-Audit und den nativen Chromium-AX-Tree-Audit für sichtbare Landmarks, Controls, Formularlabels, Bildalternativen und Dialognamen ohne Pageerrors; Screenreader-/axe-/Keycloak-Gates bleiben offen.
- Master-Asset-Audit: 154 Runtime-WebP-Dateien besitzen gültige Container-Header; 14/14 E-/F-Staging-Kopien sind SHA-256-hashgleich; alle 14 verbindlichen Redesign-Dokumente sind vorhanden. Paket-A-Archiv und semantische SVG-Symbolsätze bleiben offen.
- Ownership-Audit: Der 94-Dateien-Redesign-Diff ist gegen die Dateihoheit geprüft; `scripts/serve-client.mjs` wurde als QA-Fixture-Infrastruktur Agent 08 zugeordnet, `app/style.css` bleibt die dokumentierte Agent-01/02-Überlappung mit Agent 01 als finalem Owner.
- Live-Keycloak-Nachtrag: Der read-only Login-Check liefert HTTP 200, Formularfelder und 0 Browserfehler, aber das ausgelieferte CSS referenziert weiterhin nicht `login-daylight.webp`; Agent 07/Q5 bleiben deshalb `REVIEW`.
- Umgebungsprüfung: Docker ist installiert, aber der Linux-Daemon nicht erreichbar; der Kubernetes-Kontext `leocloud` verweigert die clusterweite Podliste per RBAC. Damit bleibt die lokale echte Keycloak-/SSE-Abnahme extern blockiert; es wurde keine Deployment- oder Clusteränderung versucht.

## Aktueller Status nach Agent

| Agent | Status | Bemerkung |
|---|---|---|
| 01 | APPROVED | Späte Map-/Crop-/Mascot-/Reduced-Motion-Funde behoben; Nachprüfung bestanden |
| 02 | APPROVED | Shell-Implementierung, Contract-Tests und Abhängigkeit auf Agent 01 geprüft |
| 03 | REVIEW | Landing-/Dashboard-/Profil-Scope implementiert; Handover-/Diff-Review offen |
| 04 | REVIEW | Implementierung und 3 Contract-/Guide-Tests grün |
| 05 | REVIEW | DM-Unit-/E2E-Regression grün; zwei Integrationsfehler behoben |
| 06 | REVIEW | Player/Table-Contracts grün; Fog-Exploration-Vertrag bewahrt |
| 07 | REVIEW | Theme-Validator und 1 Contract-Test grün |
| 08 | REVIEW | Agent-03-QA-Befund liegt vor; Gesamt-QA offen |

## Noch nicht abgeschlossen

- Kontrollierter Integrationsbranch `codex/redesign/integration` ist aktiv; unabhängige Dirty-Dateien bleiben außerhalb der Redesign-Commits.
- Assets E/F wurden kollisionsfrei in Runtime gespiegelt.
- Agent-01-Implementierung ist im bestätigten Scope abgeschlossen und nach QA-Nachtrag wieder `APPROVED`.
- Visuelle, responsive und browsernahe Accessibility-Prüfungen sind weitgehend für den Page Inventory nachgewiesen; vollständige Mockup-/Overlay-, Touch-/Dialog-, Screenreader- und Live-Keycloak-Prüfung bleibt offen. Nachweise stehen unter `reports/master-visual-responsive-2026-12-15.md` und `reports/master-accessibility-route-audit-2026-12-15.md`.

## Nächster ausdrücklicher Auftrag

Agent 01 und Agent 02 stehen auf `APPROVED`; Agent 03–07 stehen nach Implementierung auf `REVIEW`, Agent 08 auf `REVIEW`. Der aktuelle automatisierte Stand beträgt 18 Testdateien/101 JavaScript-Tests und 24/24 Browser-Tests; die Visual-/Responsive-Evidenz umfasst 78/78 fehlerfreie, überlauffreie Screenshots, ergänzt um 13/13 bestandene Accessibility-Routen. Kein Agent 03–08 ist `APPROVED`.

