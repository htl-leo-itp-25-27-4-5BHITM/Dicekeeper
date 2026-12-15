# Dicekeeper – Progress

Stand: 2026-12-15, Implementierungskoordination.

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

## Aktueller Status nach Agent

| Agent | Status | Bemerkung |
|---|---|---|
| 01 | APPROVED | Späte Map-/Crop-/Mascot-/Reduced-Motion-Funde behoben; Nachprüfung bestanden |
| 02 | APPROVED | Shell-Implementierung, Contract-Tests und Abhängigkeit auf Agent 01 geprüft |
| 03 | REVIEW | Landing-/Dashboard-/Profil-Scope implementiert; Handover-/Diff-Review offen |
| 04 | IN_PROGRESS | freigegeben; arbeitet in disjunkten View-/Guide-Dateien |
| 05 | IN_PROGRESS | freigegeben; arbeitet in DM-/Docking-Dateien |
| 06 | IN_PROGRESS | freigegeben; arbeitet in Player-/Table-Dateien |
| 07 | IN_PROGRESS | freigegeben; arbeitet ausschließlich im Keycloak-Theme |
| 08 | PLANNED | wartet auf REVIEW-fähige Implementierung |

## Noch nicht abgeschlossen

- Kontrollierter Integrationsbranch `codex/redesign/integration` ist aktiv; unabhängige Dirty-Dateien bleiben außerhalb der Redesign-Commits.
- Assets E/F wurden kollisionsfrei in Runtime gespiegelt.
- Agent-01-Implementierung ist im bestätigten Scope abgeschlossen und nach QA-Nachtrag wieder `APPROVED`.
- Visuelle und responsive Prüfungen sind noch nicht abgeschlossen; der vorhandene Agent-02-Report enthält den historischen Vor-Reparatur-Befund.

## Nächster ausdrücklicher Auftrag

Agent 01 und Agent 02 stehen auf `APPROVED`; Agent 03 steht nach Implementierung und Matrixprüfung auf `REVIEW`. Agent 04–07 sind für Welle 3 freigegeben und arbeiten parallel in disjunkten Scopes. Der aktuelle automatisierte Stand beträgt 16/93 JavaScript-Tests und 12/12 Browser-Tests; neue Agentenänderungen benötigen vor `APPROVED` eine separate Prüfung.

