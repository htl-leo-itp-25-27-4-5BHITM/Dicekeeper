# Agent 02 – Implementierungsfreigabe App Shell

Stand: 2026-12-15 19:18 Europe/Vienna
Historischer Startstatus: `IN_PROGRESS`. Reviewstatus 2026-12-15: `APPROVED`.

Agent 02 ist nach dem `APPROVED`-Gate von Agent 01 ausdrücklich freigegeben. Der vorhandene Shell-Beitrag bleibt ein Review-/Integrationsbeitrag; er darf nur innerhalb des folgenden Scopes fortgeführt werden.

## Erlaubte Dateien

- `src/main/resources/META-INF/resources/index.html`
- `src/main/resources/META-INF/resources/app/main.js`
- `src/main/resources/META-INF/resources/app/router.js`
- `src/main/resources/META-INF/resources/app/components/header.js`
- zugehörige Shell-/Navigation-Tests
- Shell-spezifische Dokumentation unter `docs/redesign/management/reports/`

`style.css` ist kein exklusiver Agent-02-Änderungsbereich. Shell-Anpassungen dort werden dem Master-Agent gemeldet und gemeinsam mit Agent 01 integriert.

## Nicht erlaubt

Keine View-Implementierung, keine Änderung an API-/SSE-/Auth-/Backend-/Spiellogik, kein Eingriff in `components/ui/**`, `mapCanvas.js`, `liveStatus.js`, `mapCropModal.js`, DM-Workspace oder Keycloak-Theme.

## Abnahmekriterien

- Header-Polling, Auth-Recovery, Notification-Navigation, Theme Toggle, Profile, Logout und Drawer-Fokus bleiben funktional unverändert.
- Hash-Routing, Table-Ausnahme und Router-Cleanup bleiben erhalten.
- Browser-Zoom bleibt möglich; Shell reflowt entlang der freigegebenen 320/480/768/1024/1440/1920-Matrix.
- Keine ungestagten unabhängigen Dateien werden verändert.
- Handover nach `HANDOVER_TEMPLATE.md`, `node --check`, gezielte JS-/Browser-Tests, `git diff --check` und responsive Smoke-Nachweis vor `REVIEW`.

## Abhängigkeit

Agent 01 ist nach der QA-Nachprüfung `APPROVED`; Agent 03 bleibt bis zu seinem eigenen Diff-/Journey-Review auf `REVIEW`.

## Review-Nachweis 2026-12-15

- 10 Shell-Contract-Tests bestanden.
- Vollständige JavaScript-Suite: 16 Testdateien/93 Tests bestanden.
- Browser-Suite: 12/12 bestanden; Smoke: 1/1 bestanden.
- Authentifizierte Header-Matrix bei 320/480/768/1024/1440/1920 px ohne horizontales Überlaufen; Drawer öffnet, fokussiert den ersten Link und gibt Fokus an den Toggle zurück.
- `getShellLayoutForPath('/campaign/:id/play')` ordnet Player korrekt dem Workspace-Kontext zu.
- `APPROVED` erteilt: Shell-Scope ist geprüft; die spätere Shared-UI-Nachprüfung ist grün, globale Seiten-/Keycloak-QA bleibt dem späteren QA-Gate vorbehalten.
