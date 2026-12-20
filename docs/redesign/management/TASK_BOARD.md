# Dicekeeper – Task Board

Stand: 2026-12-16. Ein Status darf nur nach Erfüllung der Abhängigkeiten fortgeschrieben werden.

## Welle 0 – Planung und Baseline

| ID | Aufgabe | Owner | Status | Ergebnis/Gate |
|---|---|---|---|---|
| P-01 | Redesign-Dokumente, Mockups, Assets und OpenSpec lesen | Master-Agent | APPROVED | Quelleninventar abgeschlossen |
| P-02 | Repository-Struktur und Frontend-/Keycloak-Grenzen prüfen | Master-Agent | APPROVED | SPA, Tests, Theme und Dirty Worktree dokumentiert |
| P-03 | Dateihoheit und Agentenschnittstellen festlegen | Master-Agent | APPROVED | `FILE_OWNERSHIP.md` und Registry |
| P-04 | Asset-/Dokumentenlücken als Abhängigkeiten erfassen | Master-Agent | APPROVED | `BLOCKERS.md` |
| P-05 | Baseline-Snapshot vor Implementierung sichern | Master-Agent | APPROVED | Kontrollierter Integrationsbranch und Baseline-Commit `a1c46fc`; unabhängige Dirty-Dateien ausgeschlossen |

## Welle 1 – Design System

| ID | Aufgabe | Owner | Status | Abhängigkeit |
|---|---|---|---|---|
| DS-01 | Token- und semantische CSS-Grundlage | Agent 01 | APPROVED | Tokens, responsive Regeln und Shell-Überlappung geprüft |
| DS-02 | Button/Panel/Form/Status/Toast/Dialog-Grundmuster | Agent 01 | APPROVED | Shared UI, Fokus-/ARIA- und Dialogverträge geprüft |
| DS-03 | MapCanvas/LiveStatus/MapCrop visuell vereinheitlichen | Agent 01 | APPROVED | Verhalten unverändert; Regressionstests grün |
| DS-04 | Asset-Fallbacks, Mascot- und SVG-Gate dokumentieren | Agent 01 | APPROVED | Autorisierte HTML/CSS/Text-Fallbacks und Asset-Einschränkungen dokumentiert |
| DS-05 | Unit-/Contract-Tests übergeben | Agent 01 + 08 | APPROVED | 16 Vitest-Dateien/93 Tests, Browser 12/12, Syntax- und Responsive-Nachprüfung grün |

## Welle 2 – Shell

| ID | Aufgabe | Owner | Status | Abhängigkeit |
|---|---|---|---|---|
| SH-01 | index viewport/Stylesheet-Lifecycle gemäß Entscheidung | Agent 02 | APPROVED | Viewport-Zoom, Shell-Klassifikation und Routing-Cleanup geprüft |
| SH-02 | Header, Navigation, Notifications, Theme Toggle | Agent 02 | APPROVED | Header-/Drawer-/Fokus-Verträge geprüft |
| SH-03 | Router-/View-Cleanup und Table-Ausnahme prüfen | Agent 02 | APPROVED | Table-Ausnahme und Cleanup statisch/E2E geprüft |

## Welle 3 – Seiten und Keycloak

| ID | Aufgabe | Owner | Status | Abhängigkeit |
|---|---|---|---|---|
| PG-01 | Landing, Campaign-Dashboard, Profil | Agent 03 | REVIEW | Landing-Teilabnahme und Phase-7.2-Dashboard persönlich freigegeben; Dashboard-Nachweise 102/102 JS, 4/4 E2E und 12/12 Visualzustände grün; Profilabnahme bleibt offen |
| PG-02 | Guide, Abenteuerverwaltung, Charakter/Review | Agent 04 | REVIEW | Phase 7.3.1 Formularrahmen persönlich freigegeben und B-19 `APPROVED`; Phase 7.3.2–7.3.5 gesammelt technisch umgesetzt mit 2/2 Management-E2E, 19/19 kombinierter Redesign-E2E und 11 Visualzuständen; persönliche Sammelabnahme und weitere Journey-/Visual-QA offen |
| PG-03 | DM-Cockpit, GM und Docking | Agent 05 | REVIEW | Implementierung und DM-Regression vorhanden; Visual-/Live-QA offen |
| PG-04 | Player und Table | Agent 06 | REVIEW | Implementierung, Contract-Nachweis und echte lokale Zwei-Benutzer-/SSE-Reise grün; Mockup-/Produktionsdaten-QA offen |
| PG-05 | Keycloak Login-/Email-Theme | Agent 07 | REVIEW | Lokaler Validator grün; Live-Login HTTP 200/Formular vorhanden, aber ausgeliefertes CSS ohne `login-daylight.webp`; autorisierte Veröffentlichung und vollständiger Renderlauf offen |

## Welle 4 – QA

| ID | Aufgabe | Owner | Status | Abhängigkeit |
|---|---|---|---|---|
| QA-01 | JS- und E2E-Regression | Agent 08 | REVIEW | PG-01–05 REVIEW; 101/101 JS, 25/25 Browser, 50/50 Maven-Backend, lokale Auth-Reise und echte lokale Multiplayer-/SSE-Reise grün; Produktionsdaten offen |
| QA-02 | Keyboard, Focus, Labels, Live Regions, Zoom | Agent 08 | REVIEW | 13/13 Routen bestehen DOM- und nativen Chromium-AX-Audit; Keyboard/Fokus/Reduced Motion und Kern-Tokenkontrast geprüft; Screenreader-/axe-/Keycloak- und reale Zustandsprüfung offen |
| QA-03 | 320/480/768/1024/1440/1920 Responsive Matrix | Agent 08 | REVIEW | 78 Screenshot-/Layout-Nachweise grün; CampaignDetail-, Character-/Profile-/Visibility- und Cockpit-Compact-Befunde behoben; Touch-/Dialog- und reale Datenzustände offen |
| QA-04 | Mockup-/Asset-/Kontrastprüfung | Agent 08 | REVIEW | QA-02+03; 7/7 direkte Mockupvergleiche, 154 Runtime-WebP-Header, 14/14 E-/F-Hashes, 78 Screenshot-Nachweise und Token-Kontrastnachweis vorhanden; vollständiger Overlay-/Kontrastabgleich sowie SVG-Gate offen |
| QA-05 | Phase 7.1 Landing visuelle Nachschärfung | Master-Agent + Agent 08 | APPROVED | Finale Layoutkorrektur für Hero/Nav-Fluss, Mittelachse, statischen Drachen und Ornamentgrenzen; fünf Viewports, `verify:landing-visual`, 101/101 JavaScript und 25/25 Browser grün; persönliche visuelle Freigabe am 2026-12-16 erteilt. Seitenübergreifende QA bleibt separat offen |

## Vorgezogene Phase 7.8 – Login und Registrierung

| ID | Aufgabe | Owner | Status | Abhängigkeit / Nachweis |
|---|---|---|---|---|
| AUTH-01 | Interne Login-Ansicht auf freigegebenes Fantasy-System umstellen | Master-Agent + Agent 01 | APPROVED | Funktionale IDs/Keycloak-Weiterleitung erhalten; Desktop/Tablet/Smartphone-Screenshots und Schriftprüfung grün; persönliche visuelle Freigabe am 2026-12-17 erteilt |
| AUTH-02 | Keycloak Login-/Registrierungs-Theme aktualisieren | Agent 07 | REVIEW | Loginseite und Registrierungsbutton persönlich freigegeben; offizielles Wappen, Pergament, Holz, Gold/Burgunder, statisches Maskottchen, Rahmen ohne Kachelwiederholung sowie lokaler Render-/Theme-Contract grün; Live-Veröffentlichung und vollständige Recovery-/Verify-/Email-Abnahme offen |
| AUTH-03 | Auth-Zustände und Registrierung lokal abnehmen | Agent 08 + Master-Agent | REVIEW | Login, falsches Passwort, Registrierung, Logout, Dashboard, responsive Auth-Screenshots und 0 Browser-/HTTP-Fehler nachgewiesen; persönliche Sichtprüfung der Anmeldeseite erledigt, Screenreader/axe, weitere Registrierungsansichten und Produktionsrealm offen |

## Welle 5 – Integration

| ID | Aufgabe | Owner | Status | Abhängigkeit |
|---|---|---|---|---|
| IN-01 | Agentenberichte und Diff-Scopes prüfen | Master-Agent | REVIEW | QA-01–04; Ownership-Audit, direkte Mockupvergleiche, lokale Multiplayer-/SSE-Abnahme und Deployment-Audit dokumentiert; offene Q3/Q5-/Live-Abhängigkeiten verhindern finale Integration |
| IN-02 | Merge in Wellenreihenfolge, Konflikte isolieren | Master-Agent | PLANNED | IN-01 |
| IN-03 | Full test suite, Smoke, E2E, manual visual review | Master-Agent + 08 | PLANNED | IN-02 |
| IN-04 | Final acceptance and handover | Master-Agent | PLANNED | IN-03 ohne P0-Blocker |

## Phase 8 – technische Fertigstellung und Release-Vorbereitung

| ID | Aufgabe | Owner | Status | Nachweis / Restarbeit |
|---|---|---|---|---|
| PH8-01 | Funktionale Gesamtregression | Master + 08 | REVIEW | 102/102 JavaScript, 32/32 Browser seriell, Maven bestanden; produktive OIDC-/SSE-Journeys bleiben offen |
| PH8-02 | Performance und Asset-Ladeverhalten | Master + 01 | REVIEW | Legacy-4,4-MB-Hintergrund entfernt; statische 390px-Messung dokumentiert; Realgeräte-/Produktivmessung offen |
| PH8-03 | Accessibility und Reduced Motion | Agent 08 | REVIEW | Browsernahe Verträge grün; echter Screenreader-/axe-Lauf offen |
| PH8-04 | Technische Bereinigung | Master + 01 | REVIEW | Nachweislich unnötige globale Legacy-Hintergrundanforderung entfernt; unklare Altkomponenten bewusst nicht gelöscht |
| PH8-05 | Security und Dependency-Update B-12 | Master / Dependency-Owner | REVIEW | Produktionsaudit sauber; vier Dev-/Test-Risiken dokumentiert, isoliertes Update ausstehend |
| PH8-06 | CI/CD und Release Candidate | Master | REVIEW | Quality-Workflow ergänzt, Maven-Releasepaket bestanden; Docker lokal wegen fehlendem Daemon nicht ausgeführt |
| PH8-07 | Dokumentation und Management | Master | REVIEW | Phase-8-Bericht, Blocker-, Progress- und Task-Board-Nachträge erstellt |
| PH8-08 | Zentrale Review-Galerie | Master | REVIEW | Phase-7-Galerie vorhanden und verlinkt; persönliche Prüfung bleibt offen |

## Phase 9.5 – Erweiterte technische Qualitätssicherung (2026-12-19)

| ID | Aufgabe | Owner | Status | Nachweis / Restarbeit |
|---|---|---|---|---|
| PH95-01 | Dependabot-/B-12-Analyse und Updates | Master | APPROVED | Vitest/Vite/ws kontrolliert aktualisiert; lokale Audits und Remote-Quality-Lauf 50485433178 bestanden |
| PH95-02 | Axe-/Accessibility-Audit | Master + 08 | REVIEW | 13 Routen, 0 axe-Verstöße; manuelle Screenreader-/vollständige Bildhintergrundprüfung nicht ausführbar |
| PH95-03 | CI-/Build-Prüfung | Master | APPROVED | Quality-Workflow um `-P '!dev'`, CI-only `IMAGOR_SECRET` und axe-Schritt korrigiert; Run 50485433178 mit Frontend, Backend, Produktion und Containern vollständig grün |
| PH95-04 | LeoCloud-/Kubernetes-Read-only-Audit | Master | REVIEW | Ingress, SSE-Timeouts, Healthchecks, OIDC/Secrets und Dry-Run geprüft; Live-Clusterzugriff fehlt |
| PH95-05 | Erweiterte Funktionsnachweise | Master + 08 | REVIEW | 32/32 Browser-E2E seriell; Docking/Presets/Rollen/Map/Dice/Chat/Decisions/Live-Session unter kontrollierten Fixtures nachgewiesen; produktive SSE/OIDC offen |
| PH95-06 | Review-Galerie und technische Übergabe | Master | REVIEW | Galerie um Phase-9.5-Report, axe-Nachweis und 78er Screenshot-Matrix erweitert |
| PH95-07 | Deployment-Härtung und Release-Checkliste | Master | REVIEW | Keycloak-Probes, Imagor-Digest-Pin, Secret-Platzhalter, statische Manifestvalidierung, Rollback-Helper und vollständige Release-/Abnahmechecklisten erstellt; Live-Rollout bleibt offen |

Phase 7 und alle nicht persönlich geprüften Ansichten bleiben `REVIEW`; kein Agentenstatus wird durch diesen Nachtrag auf `APPROVED` gesetzt.

## Phase 9.4.1 – visuelles Korrekturpaket (2026-12-20)

| ID | Aufgabe | Owner | Status | Nachweis / Restarbeit |
|---|---|---|---|---|
| KOR-01 | Öffentlicher Abenteuerführer | Master-Agent | REVIEW | Paket-G-Icons, sichtbare Linklabels, ruhige Bibliotheks-/Pergamentflächen, 6 Viewports ohne Überlauf; persönliche Abnahme offen |
| KOR-02 | Landing-Hero Scroll-/Viewport-Korrektur | Master-Agent | REVIEW | CSS-Spezifitätsursache behoben; klickbarer 44-px-Button im Layoutfluss, 7/7 Höhen-/Zoomnachweise ohne Clipping/Überlauf; persönliche Abnahme offen |
| KOR-03 | Keycloak Footer, Rücksprung und Rahmen | Master-Agent | REVIEW | Lokaler Browser-/Font-/Button-/Responsive-Nachweis grün; Live-Theme und persönliche Endabnahme offen |
| KOR-04 | Kampagnenübersicht Flächen und Sichtbarkeit | Master-Agent | REVIEW | Authentifizierte 6-Viewport-Matrix, Public-/Private-Badges und Pergamentflächen geprüft; persönliche Abnahme offen |

Nachweis: `reports/phase-9-4-1-visual-corrections-2026-12-20.md` und `reports/phase-9-4-1-visual-review.html`.

