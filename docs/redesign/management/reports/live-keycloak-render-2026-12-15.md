# Live-Keycloak-Render – Nachweis

**Stand:** 15.12.2026
**Prüfmodus:** read-only, keine Anmeldung und keine Produktionsänderung
**Endpoint:** `https://auth.dicekeeper.net/realms/dicekeeper`

## Beobachteter Lauf

Mit einem gültigen PKCE-Authorize-Request für den konfigurierten Client `dicekeeper-web` wurde die Login-Seite im Headless-Browser geladen.

- HTTP-Status der Login-Seite: `200`
- Seitentitel: `Anmeldung bei Dicekeeper`
- Login-Formular vorhanden: ja
- Benutzername- und Passwortfeld vorhanden: ja
- Browser-Console-/Page-Errors: keine
- ausgelieferte CSS-Datei: `/resources/5hafi/login/dicekeeper-email/css/dicekeeper-login.css`
- Live-CSS-Hash: `ddb75986356514867524a48235500d33bb604a478f4561a3235a713fd8f76fb3`
- lokaler Theme-CSS-Hash: `874bc457b51fe0578aa6c15a776da236cb431b6c463dbde1c93436e923746a86`

## Befund

Der Live-Render ist technisch erreichbar, verwendet aber nicht den aktuellen lokalen Theme-Stand. Das ausgelieferte CSS enthält keine Referenz auf `login-daylight.webp`; der lokale Theme-Validator bleibt für den Repository-Stand grün. Damit ist der Keycloak-Theme-Gate für die aktuelle Produktionsauslieferung nicht freigabefähig.

Der lokale Docker-Smoke-Lauf konnte nicht gestartet werden, weil im Arbeitsumfeld kein Docker-Daemon verfügbar ist (`/var/run/docker.sock` fehlt). Es wurden keine Zugangsdaten verwendet und keine externe Änderung vorgenommen.

## Nachprüfung der lokalen Deployment-Wege

- Docker CLI und Docker-Desktop-Kontext sind vorhanden, Docker Desktop läuft jedoch nicht; ein lokaler Container-Smoke-Lauf bleibt daher nicht ausführbar.
- Der lesend geprüfte Kubernetes-Kontext `leocloud` ist erreichbar, enthält aber keine Dicekeeper-/Keycloak-Deployments oder Pods, die für diesen Arbeitsstand freigegeben wären.
- Der Live-Verifier wurde erneut ausgeführt: Login-Status `200`, Formular/Felder vorhanden, keine Browserfehler; der aktuelle Live-CSS-Stand referenziert weiterhin nicht `login-daylight.webp` und bleibt damit vom Repository-Theme abweichend.

## Konsequenz

`B-11` bleibt aktiv. Für die Auflösung muss der aktuelle Theme-Commit über den vorgesehenen Keycloak-Image-/Deployment-Prozess ausgerollt und anschließend derselbe Live-Renderlauf erneut ausgeführt werden. Bis dahin bleibt Agent 07 auf `REVIEW`.
