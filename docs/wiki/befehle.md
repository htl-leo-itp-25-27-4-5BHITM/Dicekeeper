---
titel: Befehle
stand: 2026-12-18
code: [package.json, pom.xml, scripts, playwright.config.js, vitest.config.js, .github/workflows]
quellen: [README.md, docs/development-box.md, package.json]
---
# Befehle

Alle aus der Repo-Wurzel.

## Lokal starten
| Befehl | Wirkung |
|---|---|
| `./mvnw quarkus:dev` | Dev-Modus auf `http://localhost:8080`. Startet vorher automatisch `scripts/port-forward-start.sh` (Maven-Profil `dev`). |
| `./scripts/port-forward-start.sh` | PostgreSQL `svc/postgres` → `localhost:5432`, Keycloak-Proxy `localhost:8000` → `auth.dicekeeper.net` |
| `PORT_FORWARD_KEYCLOAK=1 ./scripts/port-forward-start.sh` | roher Keycloak-Port-Forward statt Proxy |
| `DICEKEEPER_SKIP_LOCAL_PORT_FORWARDS=1` | Port-Forwards überspringen (DevBox) |

Braucht `kubectl` auf Namespace `student-it200233` und eine `.env` (siehe [Auth](komponenten/auth-keycloak.md)).

## Tests
| Befehl | Wirkung |
|---|---|
| `./mvnw test` bzw. `./mvnw -B -P '!dev' test` | Java-Tests (H2, OIDC aus). `-P '!dev'` verhindert die Port-Forwards. |
| `npm run test:js` | Vitest-Unit-Tests (`tests/js`) |
| `npm run test:browser` | Playwright (`tests/e2e`) |
| `npm run test:browser:smoke` | nur Smoke-Test |
| `npm test` | JS + Browser. Details: [Tests](komponenten/tests.md) |

## Prüfskripte
`npm run verify:account-deletion-config`, `verify:password-recovery-theme`, `verify:password-recovery-realm`, `verify:oidc-boundary`, `verify:live-session-recovery`, `smoke:keycloak-theme`; Skripte unter `scripts/`. `scripts/validate-edge-routing.sh` für das Edge-Routing.

## Bauen und Deployen
| Befehl | Wirkung |
|---|---|
| `./mvnw -B -P '!dev' -DskipTests package` | Produktionspaket |
| Push auf `main` / `develop` | GitHub Action `deploy.yml` baut und deployt Prod / Dev ([Deployment](komponenten/deployment.md)) |
| `./scripts/deploy.sh` | pusht `main` (Vorsicht: [Stolperfalle](stolperfallen/deployment-und-k8s.md)) |
| `./scripts/devbox.sh -n student-it200233 validate\|shell\|status\|port-forward` | [DevBox](komponenten/devbox.md) |

## Wiki
`node scripts/wiki-pruefen.mjs` prüft dieses Wiki.
