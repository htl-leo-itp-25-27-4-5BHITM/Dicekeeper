---
titel: Stolperfallen Auth und Login
stand: 2026-12-18
code: [src/main/resources/application.properties, scripts/port-forward-start.sh, scripts/keycloak-local-proxy.mjs, src/main/resources/META-INF/resources/app/services/auth.js, keycloak/Dockerfile]
quellen: [README.md, docs/operations/password-recovery.md, docs/specification/evidence.md]
---
# Stolperfallen Auth und Login

- **Port 8000 belegt:** Der Keycloak-Proxy startet nicht, wenn ein anderer Prozess auf `localhost:8000` lauscht. Den alten Listener beenden. Veraltete PID-Dateien (`.keycloak-local-proxy.pid`, `.portforward*.pid`) räumt das Skript selbst auf.
- **Login lokal klappt nicht:** Im Keycloak-Client fehlt der Callback `http://localhost:8080/api/auth/callback`. Er muss exakt so heißen (fester Callback).
- **Abgelaufene Sitzung:** `fetch` bekommt **499** statt 401/302. Eigene Fetch-Aufrufe müssen über den Interceptor aus `auth.js` laufen, sonst startet keine Wiederherstellung.
- **Refresh-Rennen:** Vor Quarkus 3.40 brachen gleichzeitige Requests nach Tokenablauf ab. `refresh-token-cache-time-to-live` nicht entfernen.
- **Keycloak-Version:** nie unter 26.8.1 (CVE-2026-18963), keine fließenden Tags.
- **Dev-Client** `dicekeeper-dev-web` darf keine Admin-Rollen haben (gemeinsamer Realm mit Prod).
- **Test-Profil:** OIDC ist aus. Echte Login-Fehler zeigen sich erst lokal oder mit `npm run verify:oidc-boundary`.
