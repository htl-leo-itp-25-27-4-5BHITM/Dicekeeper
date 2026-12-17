# Dicekeeper – Lokaler Entwicklungsstack

Stand: 2026-12-17

## Wiederverwendbarer Start

Der vollständige lokale Start ist über [start-local-stack.ps1](../../../scripts/start-local-stack.ps1) reproduzierbar:

```powershell
powershell -NoProfile -ExecutionPolicy Bypass -File .\scripts\start-local-stack.ps1
```

Der Prüfmodus wartet nur auf die bereits gestarteten Dienste:

```powershell
powershell -NoProfile -ExecutionPolicy Bypass -File .\scripts\start-local-stack.ps1 -WaitOnly
```

Die WSL-Distribution und der Projektpfad können über `DICEKEEPER_WSL_DISTRO` und `DICEKEEPER_WSL_PROJECT_PATH` angepasst werden.

## Verwendete Konfiguration

- PostgreSQL-Container `postgres` wird geprüft und bei Bedarf gestartet.
- Isolierter Keycloak-Container `dicekeeper-local-keycloak`, Keycloak 26.8.1, direkt auf `localhost:8180`.
- Quarkus Dev auf `localhost:8080` mit lokaler H2-Dateidatenbank `target/dicekeeper-dev`.
- Frontend wird durch Quarkus/Quinoa auf Port 8080 ausgeliefert.
- SSE-Endpunkte laufen im Quarkus-Backend; ein separater SSE-Prozess ist nicht erforderlich.
- Ein Keycloak-Proxy ist in dieser direkten Port-8180-Konfiguration nicht erforderlich.
- Die geprüfte lokale OIDC-Konfiguration verwendet Realm `dicekeeper` und Client `dicekeeper-web`.

## Tatsächlich ausgeführte Nachweise

| Prüfung | Ergebnis |
|---|---|
| `http://localhost:8080/q/health` | HTTP 200 |
| `http://localhost:8080/` | HTTP 200 |
| Keycloak OIDC Discovery auf Port 8180 | HTTP 200 |
| App-Loginseite | PASS |
| Keycloak-Loginseite | PASS |
| `/api/auth/me` nach Login | PASS |
| Dashboard `/campaigns` | PASS |
| Profil `/profile` | PASS |
| Guide `/guide` | PASS |
| Logout | PASS |
| Browser-/HTTP-Fehler während der Reise | 0 / 0 |

Die Browserprüfung wurde mit `scripts/verify-local-auth-journey.mjs` ausgeführt. Die Testdaten wurden nicht in Repository-Dateien geschrieben.

## Lokale Zugangsdaten

- Dashboard: [http://localhost:8080/#/campaigns](http://localhost:8080/#/campaigns)
- Keycloak: [http://localhost:8180](http://localhost:8180)
- Benutzername: `redesign-test`
- Lokales Testpasswort: `RedesignTest-2026!`

Das Passwort wurde für den bereits vorhandenen lokalen Testbenutzer im isolierten Keycloak-Container gesetzt. Es ist nicht in Git, Anwendungskonfiguration oder diesem Bericht gespeichert.

## Abgrenzung

Es wurden keine freigegebenen Designs, Views, APIs, Spielregeln oder Produktions-/Clusterressourcen geändert. Die vorhandenen unabhängigen Arbeitsbaumänderungen bleiben außerhalb dieses Nachweises.
