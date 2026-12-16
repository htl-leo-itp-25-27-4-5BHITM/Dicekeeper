# Lokale Authentifizierungsreise

Stand: 2026-12-16

Der lokale Nachweis wurde gegen `http://localhost:8080` mit dem isolierten Keycloak-Container auf Port 8180 ausgeführt. Zugangsdaten wurden ausschließlich über Prozessumgebungsvariablen übergeben und nicht gespeichert.

| Schritt | Ergebnis |
|---|---|
| App-Loginseite | PASS |
| Keycloak-Loginseite | PASS |
| `/api/auth/me` nach Login | HTTP 200 |
| `/campaigns` | PASS |
| `/profile` | PASS |
| `/guide` | PASS |
| Logout | PASS |
| Browserfehler/HTTP-Fehler | 0/0 |

Screenshots: [`2026-12-16-local-auth`](./screenshots/2026-12-16-local-auth/).
