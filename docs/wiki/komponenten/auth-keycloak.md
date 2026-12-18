---
titel: Auth und Keycloak
stand: 2026-12-18
code: [src/main/java/security, src/main/resources/application.properties, scripts/keycloak-local-proxy.mjs, keycloak, k8s/keycloak-deployment.yaml, src/main/resources/META-INF/resources/app/services/auth.js]
quellen: [README.md, docs/operations/password-recovery.md, src/main/resources/application.properties]
---
# Auth und Keycloak

- Quarkus OIDC als `web-app` (Cookie-Sitzung, PKCE), Realm `dicekeeper` auf `https://auth.dicekeeper.net`. Keycloak-Image fest **26.8.1** (`keycloak/Dockerfile`), Theme `dicekeeper-email`.
- **Fester Callback** `/api/auth/callback`, keine dynamischen Redirects ([Entscheidung](../entscheidungen/keycloak-als-identitaet.md)). Weitere Pfade: `/api/auth/login`, `/me`, `/logout`, `/error`, `/session-expired`.
- Clients: Prod `dicekeeper-web`, Dev `dicekeeper-dev-web` (gleicher Realm). Im Dev-Deployment ist die Keycloak-Admin-API aus.
- Token-Refresh: `refresh-expired=true`, `refresh-token-cache-time-to-live=5S` gegen gleichzeitige Refreshes, `session-age-extension=5M`.
- Abgelaufene Sitzung bei `fetch`: HTTP **499**. `auth.js` fängt das ab und startet genau einen Re-Login.

## Lokal
Keycloak-Proxy `localhost:8000` → `auth.dicekeeper.net` (`scripts/keycloak-local-proxy.mjs`). Im Dev-Profil Discovery aus, Pfade fest eingetragen, `issuer=any`.

`.env` braucht: `DEV_KEYCLOAK_AUTH_SERVER_URL`, `KEYCLOAK_CLIENT_ID`, `KEYCLOAK_CLIENT_SECRET`, `KEYCLOAK_STATE_SECRET` (Werte nie ins Wiki). Keycloak-Client braucht Redirect `http://localhost:8080/api/auth/callback`, Post-Logout `http://localhost:8080/*`, Web-Origin `http://localhost:8080`.

## Spieler-Sync
`SecurityIdentityService.getOrCreateCurrentPlayer`: legt nach Login den lokalen `player` an. Benutzername/Anzeigename aus Claims nur, solange sie generiert aussehen. Kein Neuanlegen, wenn ein Löschmarker existiert ([Kontolöschung](../systeme/konto-loeschung.md)).

Siehe auch [Passwort-Wiederherstellung](../systeme/passwort-wiederherstellung.md), [Stolperfallen Auth](../stolperfallen/auth-und-login.md).
