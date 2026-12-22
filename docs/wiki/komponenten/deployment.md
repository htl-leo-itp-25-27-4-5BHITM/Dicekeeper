---
titel: Deployment
stand: 2026-12-22
code: [.github/workflows/deploy.yml, Dockerfile, k8s, scripts/deploy.sh, keycloak/Dockerfile]
quellen: [README.md, .github/workflows/deploy.yml]
---
# Deployment

| Branch | Umgebung | Image-Tag | Manifeste |
|---|---|---|---|
| `main` | Prod `dicekeeper.net` | `latest` + Commit-SHA | `k8s/` |
| `develop` | Dev `dev.dicekeeper.net` | `dev` + Commit-SHA | `k8s/dev/` |

- Registry: `ghcr.io/htl-leo-itp-25-27-4-5bhitm/dicekeeper`. Cluster: LeoCloud, Namespace `student-it200233`.
- Ablauf `deploy.yml`: Image bauen (Dockerfile: Maven-Build mit `-P '!dev'`, JRE 21, `-Xmx512m`) → Secrets per `kubectl create secret` neu erzeugen → Manifeste anwenden → Deployment-Image auf SHA setzen → Ingress erst `--dry-run=server`, dann echt → Rollout abwarten → **ganzen Cloudflare-Cache leeren** (`purge_everything`, Secrets `CF_ZONE_ID`, `CF_API_TOKEN`; fehlen sie, wird übersprungen).
- Keycloak-Image wird nur bei Änderungen unter `keycloak/` und nur für Prod gebaut, vorher Theme-Validierung.
- Prod verlangt die Repo-Variable `ACCOUNT_DELETION_ENABLED` = `true` oder `false`, sonst bricht der Workflow ab. Dev: `DEV_ACCOUNT_DELETION_ENABLED`, Standard `false`.
- Dev-Secrets in GitHub: `DEV_DB_PASSWORD`, `DEV_KEYCLOAK_CLIENT_SECRET`, `DEV_KEYCLOAK_STATE_SECRET` (+ optionale Overrides). Dev-DB einmalig anlegen.
- Öffentlicher Weg: Cloudflare → VPS → LeoCloud ([Edge-Routing](edge-routing.md)).
- DevBox hat eigenen Workflow `devbox.yml` ([DevBox](devbox.md)).

Siehe [Stolperfallen Deployment](../stolperfallen/deployment-und-k8s.md).
