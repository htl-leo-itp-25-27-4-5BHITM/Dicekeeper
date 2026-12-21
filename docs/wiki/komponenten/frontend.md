---
titel: Frontend (Vanilla-JS-SPA)
stand: 2026-12-21
code: [src/main/resources/META-INF/resources/index.html, src/main/resources/META-INF/resources/app]
quellen: [src/main/resources/META-INF/resources/app/main.js, docs/dm-workspace.md]
---
# Frontend (Vanilla-JS-SPA)

Native ES-Module ohne Build-Schritt und ohne Framework ([Entscheidung](../entscheidungen/vanilla-js-ohne-framework.md)). Quarkus liefert alles aus `src/main/resources/META-INF/resources/` statisch aus. Hash-Router (`#/…`).

## Aufbau `app/`
| Ordner/Datei | Inhalt |
|---|---|
| `main.js` | Routen. Spezielle Kampagnen-Routen vor `/campaign/:id`. |
| `router.js` | Hash-Router |
| `views/` | eine Datei pro Seite (`GMView.js` 947 Z., `PlayerView.js` 1036 Z., `TableView`, `CockpitView`, …) |
| `components/` | `mapCanvas.js` (Karte, 1123 Z., [System](../systeme/karten-fog-of-war.md)), `dmWorkspace.js` ([DM-Arbeitsbereich](../systeme/dm-arbeitsbereich.md)), `header.js`, `campaignAiAssistant.js`, `agentSkills.js` |
| `services/` | `auth.js` (Fetch-Interceptor), `campaignEvents.js` (SSE), `liveSnapshots.js`, `dmLayout.js`, `campaignAiPrompt.js`, `sessionDraft.js`, `utils.js` |
| `dev/` | KI-Testseite (nur Dev) |
| `guide/` | Inhalt der Anleitung `#/guide` |

## Routen
`/`, `/guide`, `/login`, `/profile`, `/campaigns`, `/character/create`, `/character/edit/:id`, `/campaign/new`, `/campaign/:id/edit|select-character|review/:cpId|cockpit|table|gm|play`, `/campaign/:id`, `/dev/ki-test`. Versteckt, nicht verlinkt: `/campaign/:id/wiki` ([Story-Wiki als Graph](../systeme/story-wiki-graph.md)).

## Browser-Speicher
- `sessionStorage`: `player` (aktueller Spieler), Entwürfe (Charakter, Kampagne, KI-Ergebnis)
- `localStorage`: `dicekeeper-theme`, Spielernotizen `notes_<campaignId>_<playerId>`, DM-Layout `dicekeeper.dm.workspace.v1.*`

Bilder: lokal direkt `/uploads/…`, sonst über `/img?…` → [imagor](medien-imagor.md).
