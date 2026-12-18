---
titel: Live-Sitzung wiederherstellen
stand: 2026-12-18
code: [src/main/resources/META-INF/resources/app/services/campaignEvents.js, src/main/resources/META-INF/resources/app/services/liveSnapshots.js, src/main/resources/META-INF/resources/app/services/auth.js, src/main/resources/META-INF/resources/app/components/liveStatus.js, src/main/resources/META-INF/resources/app/components/header.js]
quellen: [docs/specification/evidence.md, specs/live-session-recovery.plan.md, openspec/changes/archive/2026-10-12-stabilize-live-session-recovery]
---
# Live-Sitzung wiederherstellen

Ziel: Nach Verbindungsabbruch oder abgelaufener Anmeldung zeigt der Client nur einen **vollständigen** neuen Stand, nie einen halben.

- WENN SSE abbricht, DANN Reconnect nach 1/2/5/10 s ([Live-Sync](../komponenten/live-sync.md)).
- WENN (Re)connect, ID-Lücke oder falsche Reihenfolge, DANN Snapshot laden: `campaign`, `decisions`, `markers`, `state`. Alle vier müssen klappen. Sonst bleibt der alte Stand, Status `stale`.
- WENN eine Anfrage 499 liefert (Sitzung abgelaufen), DANN stoppt das Benachrichtigungs-Polling, Status `reauthenticating`. Ein Klick auf „Anmelden“ startet **genau einen** Login, auch bei Mehrfachklick.
- WENN 403, DANN `revoked` (Zugriff entzogen).
- Polling der ungelesenen Benachrichtigungen: alle **30 s** (`header.js`).

Serverseitig gelöst mit Quarkus 3.40 + `refresh-token-cache-time-to-live=5S`: 8 gleichzeitige Requests nach Tokenablauf (300 s) gehen alle durch (Nachweis 2026-10-09).

Tests: `tests/e2e/live-session-*.spec.js`, `npm run verify:live-session-recovery`, `npm run verify:oidc-boundary`.
