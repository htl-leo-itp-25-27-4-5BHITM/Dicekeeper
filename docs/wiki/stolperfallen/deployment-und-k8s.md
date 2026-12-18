---
titel: Stolperfallen Deployment und Kubernetes
stand: 2026-12-18
code: [.github/workflows/deploy.yml, scripts/deploy.sh, k8s, Dockerfile, pom.xml]
quellen: [.github/workflows/deploy.yml, docs/operations/edge-routing.md, docs/operations/account-deletion.md]
---
# Stolperfallen Deployment und Kubernetes

- **`scripts/deploy.sh` macht `git add -A`**, wenn es ungespeicherte Änderungen findet. Damit landen auch unbeabsichtigte Dateien im Commit (z. B. `Claude outputs/`). Vorher `git status` prüfen.
- **Prod-Deploy bricht ab**, wenn die Repo-Variable `ACCOUNT_DELETION_ENABLED` nicht genau `true` oder `false` ist.
- **Secrets werden bei jedem Deploy gelöscht und neu angelegt** (`kubectl delete secret` + `create`). Werte, die nur von Hand im Cluster stehen, gehen verloren.
- **Maven-Profil `dev`** startet bei `quarkus:dev` die Port-Forwards. Im Docker-Build und in CI darum immer `-P '!dev'`.
- **`k8s/secret.yaml` ist in `.gitignore`.** Nie ein echtes Secret einchecken.
- **Edge-Routing:** Ingresses `dicekeeper`, `dicekeeper-dev`, `dashboard` nicht ändern. Die alten `dicekeeper-edge-*-headers`-ConfigMaps nicht wieder anlegen. `QUARKUS_HTTP_PROXY_ENABLE_FORWARDED_HOST=false` nicht entfernen.
- **Redeploy löscht den Live-Spielzustand** ([Live und Daten](live-und-daten.md)).
- **Schema-Änderungen:** Hibernate `update` vergrößert keine Spalten und löscht nichts. Längere Spalten brauchen eine Startup-Migration wie `CampaignStoryColumnMigration`.
