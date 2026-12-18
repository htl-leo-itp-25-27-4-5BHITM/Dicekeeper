---
titel: Live-Synchronisation (SSE)
stand: 2026-12-18
code: [src/main/java/campaign/SseBroadcaster.java, src/main/java/campaign/GameSseResource.java, src/main/java/campaign/GameState.java, src/main/resources/META-INF/resources/app/services/campaignEvents.js, src/main/resources/META-INF/resources/app/services/liveSnapshots.js, src/main/resources/META-INF/resources/app/components/liveStatus.js]
quellen: [openspec/specs/live-synchronization/spec.md, docs/specification/evidence.md]
---
# Live-Synchronisation (SSE)

Server-Sent Events pro Kampagne: `GET /api/campaign/{id}/sse`. Keine WebSockets.

## Server
- `SseBroadcaster` hält Verbindungen im Speicher, je Kampagne eine Menge.
- WENN `broadcast` in einer aktiven Transaktion läuft, DANN wird erst **nach Commit** gesendet; bei Rollback gar nicht.
- Jedes Ereignis hat eine fortlaufende `id`; `reconnectDelay` 2000 ms.
- Heartbeat alle **20 s** (Ereignis `heartbeat`).
- Ereignisse ([Live-Spiel](../systeme/live-spiel.md)): `turn`, `dice`, `hp`, `player_active`, `decision`, `vote`, `decision_resolved`, `marker_add|move|remove`, `marker_group`, `fog_updated`, `undo`, `state_reset`, `campaign_updated`, `campaign_started`, `roster_updated`.

## Client (`campaignEvents.js`)
- Reconnect nach 1 s, 2 s, 5 s, 10 s (danach 10 s).
- Kein Heartbeat seit **45 s** → Verbindung gilt als tot.
- ID-Lücke oder falsche Reihenfolge → kompletter Snapshot neu laden.
- Zustände: `connecting`, `reconciling`, `current`, `reconnecting`, `stale`, `unavailable`, `revoked`.
- Details: [Live-Sitzung wiederherstellen](../systeme/live-sitzung-wiederherstellung.md).

Mehrere Server-Instanzen würden sich nicht sehen: Verbindungen und Spielzustand sind prozesslokal ([Stolperfalle](../stolperfallen/live-und-daten.md)).
