# Dicekeeper – Master Plan

## Zweck

Dieses Dokument ist die zentrale technische Planung für das Frontend-Redesign „The Living Chronicle“. Es gilt für die acht Implementierungsagenten und die spätere Integration. In dieser Planungsphase werden keine Produktdateien, Views, Styles, APIs, Backend-Dateien oder Spiellogik geändert.

Stand: 2026-12-15, Europe/Vienna.

## Nicht verhandelbare Verträge

- Bestehende Funktionalität, Hash-Routing, Keycloak-Authentifizierung und Serverautorisierung bleiben erhalten.
- Keine Änderung an Backend, API-Verträgen, Datenmodellen, SSE-/Snapshot-Logik oder Spiellogik.
- DM-Docking mit Dock/Tab/Float/Resize/Close/Restore/Preset/Persistenz bleibt vollständig erhalten.
- `createMapCanvas`, `createLiveStatus`, Header-Lifecycle und Media-Fallbacks bleiben kompatibel.
- Table bleibt eine immersive read-only Projektion ohne globalen App-Header.
- Freigegebene Mockups und bestehende Redesign-Dokumente sind visuelle Leitplanken, keine Quelle für neue Produktfunktionen.
- Keine Aufgabe wird ohne Tests, visuelle Prüfung und dokumentierte Abnahme als abgeschlossen markiert.

## Verbindliche Quellen und Priorität

1. Tatsächlicher Code und technische Erhaltungsverträge aus `FRONTEND_AUDIT.md`, `FUNCTIONAL_REQUIREMENTS.md` und `COMPONENT_INVENTORY.md`.
2. Freigegebene Mockups in `docs/redesign/mockup/`.
3. `DESIGN_VISION.md`, `DESIGN_SYSTEM.md`, `DESIGN_TOKENS.md`, `COMPONENT_SPECIFICATION.md`, `ANIMATION_GUIDELINES.md`, `RESPONSIVE_GUIDELINES.md` und `MASCOT_GUIDELINES.md`.
4. `ASSET_MANIFEST.md` und `ASSET_VALIDATION.md`.
5. Baseline-Spezifikationen in `openspec/specs/` und aktive OpenSpec-Änderungen nur als Planungs-/Abgrenzungskontext.

## Repository-Baseline

- Frontend: nicht bundler-basierte ES-Modul-SPA unter `src/main/resources/META-INF/resources/app/`.
- Einstieg: `index.html` → `app/main.js` → Hash-Router → Views.
- Globales CSS: `app/style.css`; DM-spezifisches CSS: `app/dmWorkspace.css`.
- Gemeinsame Komponenten: Header, Toast, LiveStatus, MapCanvas, MapCropModal, DMWorkspace, AgentSkills.
- Gemeinsame Services: Auth/Recovery, Theme, Campaign Events, Live Snapshots, Session Draft, Validation, Media/Utils, Dice Icons, DM Layout.
- Tests: Vitest unter `tests/js/`, Playwright unter `tests/e2e/`.
- Keycloak-Theme: `keycloak/themes/dicekeeper-email/`.
- Es existiert keine `AGENTS.md` im Repository. Bis eine höher priorisierte Arbeitsanweisung angelegt wird, sind diese Management-Dokumente die gemeinsame Redesign-Planung.
- Das Arbeitsverzeichnis enthält bereits fremde/unklare Änderungen. Sie werden nicht überschrieben; die Integrationsplanung verlangt vor Agentenarbeit einen dokumentierten Baseline-Snapshot.

## Wellen und Reihenfolge

| Welle | Inhalt | Agenten | Eintrittskriterium | Austrittskriterium |
|---|---|---|---|---|
| 1 | Design System und gemeinsame Komponenten | 01 | Quellen gelesen, Verträge bestätigt | Tokens, gemeinsame Komponenten und Contract-Tests stehen; keine Funktionseinbuße |
| 2 | App Shell, Navigation und Layout | 02 | Agent 01 liefert stabile Tokens/Komponentenverträge | Header, Router, Shell und View-Lifecycle bleiben kompatibel |
| 3 | Seiten, Live-Projektionen und Keycloak | 03–07 | Welle 1+2 APPROVED; Asset-Gates für den jeweiligen Teil geklärt | alle zugewiesenen Routen visuell umgesetzt und funktional geprüft |
| 4 | QA, Accessibility, Responsive | 08 | Welle 3 REVIEW-fähig | Testmatrix, visuelle Regression und Accessibility-Befunde bearbeitet |
| 5 | Integration und finale Abnahme | Master-Agent | alle Agenten APPROVED, Blocker geschlossen | Merge-Reihenfolge, Smoke-/E2E-/Responsive-Prüfung und Abnahmebericht abgeschlossen |

## Freigaberegel

Eine Aufgabe wechselt nur von `PLANNED`/`READY` nach `IN_PROGRESS`, wenn ihre Abhängigkeiten erfüllt und die Dateihoheit bestätigt ist. `REVIEW` bedeutet implementiert, aber noch nicht freigegeben. `APPROVED` erfordert die passenden Tests und eine Design-/Accessibility-Prüfung. `INTEGRATED` darf erst nach konfliktfreiem Merge und abschließender Regression gesetzt werden.

## Aktueller Gesamtstatus

Die Planungsdokumentation ist erstellt. Agent 01 ist ausdrücklich freigegeben und nach Implementierung, QA-Nachtrag und Contract-Tests auf `APPROVED` gesetzt. Agent 02 ist für den bestätigten Shell-Scope ebenfalls `APPROVED`; Agent 03–08 bleiben nach ihren Implementierungs-/QA-Berichten auf `REVIEW`. Der kontrollierte Integrationsbranch `codex/redesign/integration` enthält den geprüften Redesign-Stand einschließlich des Compact-Control-Follow-ups; unabhängige Dirty-Dateien bleiben ausgeschlossen. Der lokale Stand weist 101/101 JavaScript-, 50/50 Maven-Backend- und 24/24 Browser-Tests, einen grünen Quarkus-HTTP-Smoke, 78/78 fehlerfreie und überlauffreie Visual-Fixture-Screenshots, 13/13 bestandene DOM-/Chromium-AX-Accessibility-Routen sowie grüne lokale Keycloak-Validatoren aus. Nach den CampaignDetail-Funden wurden auch legacy-violette Charakter-/Profilaktionen, Cockpit-Compact-Layout und Character-Review-Aktionen nachgeschärft und erneut geprüft. Q2–Q5 bleiben wegen fehlender vollständiger authentifizierter Server-/SSE-Journey-, Visual-, manueller Touch-/Dialog- und Live-Keycloak-Nachweise offen; Q6 ist noch nicht gestartet. Paket-A-Archiv und SVG-Symbolsätze werden mit autorisierten Fallbacks dokumentiert. Details stehen in `AGENT_REGISTRY.md`, `BLOCKERS.md`, `PROGRESS.md` und den Agentenfreigaben.

### Aktualisierung 2026-12-18

Die technische Sammelumsetzung der verbleibenden Phase 7 ist abgeschlossen und in der zentralen Galerie sowie im technischen Bericht dokumentiert. Die aktualisierten Nachweise umfassen 102/102 JavaScript-Tests, 19/19 relevante Browser-/Docking-/Accessibility-Prüfungen, Maven-/Quarkus-Testlauf, Recovery-/Realm-Validatoren und 78 gerenderte Zustände ohne Pageerrors oder horizontale Überläufe. Die Agenten 03–08 und alle neu bearbeiteten Phasen bleiben `REVIEW`; Phase 7.10 wird nicht autonom abgeschlossen. B-21 bis B-23 dokumentieren persönliche, Live-/Deployment- und Dependency-Restabhängigkeiten.

