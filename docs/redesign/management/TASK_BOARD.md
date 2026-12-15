# Dicekeeper – Task Board

Stand: 2026-12-15. Ein Status darf nur nach Erfüllung der Abhängigkeiten fortgeschrieben werden.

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
| DS-01 | Token- und semantische CSS-Grundlage | Agent 01 | REVIEW | Baseline-Snapshot erstellt; Shell-CSS-Überlappung dokumentiert |
| DS-02 | Button/Panel/Form/Status/Toast/Dialog-Grundmuster | Agent 01 | REVIEW | Shared UI und Fokus-/ARIA-Verträge implementiert |
| DS-03 | MapCanvas/LiveStatus/MapCrop visuell vereinheitlichen | Agent 01 | REVIEW | Verhalten unverändert; gezielte Regressionstests grün |
| DS-04 | Asset-Fallbacks, Mascot- und SVG-Gate dokumentieren | Agent 01 | BLOCKED | SVG-Symbolsätze und Paket-A-Archiv bleiben offen |
| DS-05 | Unit-/Contract-Tests übergeben | Agent 01 + 08 | REVIEW | 13 Vitest-Dateien, 79 Tests grün; Accessibility-/Visual-Gate offen |

## Welle 2 – Shell

| ID | Aufgabe | Owner | Status | Abhängigkeit |
|---|---|---|---|---|
| SH-01 | index viewport/Stylesheet-Lifecycle gemäß Entscheidung | Agent 02 | BLOCKED | DS APPROVED; vorhandener Shell-Patch in REVIEW |
| SH-02 | Header, Navigation, Notifications, Theme Toggle | Agent 02 | BLOCKED | SH-01; Agent 02 bleibt gesperrt |
| SH-03 | Router-/View-Cleanup und Table-Ausnahme prüfen | Agent 02 | BLOCKED | SH-01; Agent 02 bleibt gesperrt |

## Welle 3 – Seiten und Keycloak

| ID | Aufgabe | Owner | Status | Abhängigkeit |
|---|---|---|---|---|
| PG-01 | Landing, Campaign-Dashboard, Profil | Agent 03 | BLOCKED | DS+SH APPROVED; Agent 03 bleibt gesperrt |
| PG-02 | Guide, Abenteuerverwaltung, Charakter/Review | Agent 04 | PLANNED | DS+SH APPROVED |
| PG-03 | DM-Cockpit, GM und Docking | Agent 05 | PLANNED | DS+SH APPROVED; Live/Map Contracts |
| PG-04 | Player und Table | Agent 06 | PLANNED | DS+SH APPROVED; Live/Map Contracts |
| PG-05 | Keycloak Login-/Email-Theme | Agent 07 | PLANNED | Design-/Kontrast-Gate |

## Welle 4 – QA

| ID | Aufgabe | Owner | Status | Abhängigkeit |
|---|---|---|---|---|
| QA-01 | JS- und E2E-Regression | Agent 08 | PLANNED | PG-01–05 REVIEW |
| QA-02 | Keyboard, Focus, Labels, Live Regions, Zoom | Agent 08 | PLANNED | QA-01 |
| QA-03 | 320/480/768/1024/1440/1920 Responsive Matrix | Agent 08 | PLANNED | QA-01 |
| QA-04 | Mockup-/Asset-/Kontrastprüfung | Agent 08 | PLANNED | QA-02+03 |

## Welle 5 – Integration

| ID | Aufgabe | Owner | Status | Abhängigkeit |
|---|---|---|---|---|
| IN-01 | Agentenberichte und Diff-Scopes prüfen | Master-Agent | PLANNED | QA-01–04 |
| IN-02 | Merge in Wellenreihenfolge, Konflikte isolieren | Master-Agent | PLANNED | IN-01 |
| IN-03 | Full test suite, Smoke, E2E, manual visual review | Master-Agent + 08 | PLANNED | IN-02 |
| IN-04 | Final acceptance and handover | Master-Agent | PLANNED | IN-03 ohne P0-Blocker |

