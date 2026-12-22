---
titel: Stolperfallen Deployment und Kubernetes
stand: 2026-12-22
code: [.github/workflows/deploy.yml, src/main/resources/application.properties, scripts/deploy.sh, k8s, Dockerfile, pom.xml, src/main/java/ai/story/StoryAiResource.java]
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
- **Alte JS-Dateien nach Deploy:** Dateien unter `/app/` haben keine Versionsnummer im Namen. Quarkus schickt für statische Dateien standardmäßig `public, immutable, max-age=86400`, dann halten Cloudflare und Browser alte Module bis zu 24 h. Darum: `deploy.yml` leert den ganzen Cloudflare-Cache (`purge_everything`), und `quarkus.http.static-resources.max-age=60S` begrenzt den Browser-Cache auf 60 s (Test `StaticResourceCachingTest`). Den Wert nicht entfernen. Prüfen: `curl -sI https://dicekeeper.net/app/main.js` → `cache-control`, `cf-cache-status`, `age`. Lokal (`quarkus:dev`) gibt es keinen Cache-Header.
- **Cloudflare überschreibt die Browser-Cache-Zeit:** WENN die Zone-Einstellung *Caching → Configuration → Browser Cache TTL* nicht auf „Respect Existing Headers“ steht, DANN ersetzt Cloudflare kürzere `max-age`-Werte durch seinen eigenen Wert. Gesehen am 2026-12-22: Der Pod schickt `max-age=60`, beim Browser kommt `max-age=14400` (4 h) an. Nur im Cloudflare-Dashboard änderbar, nicht im Repo. Prüfen: `curl -sI https://dicekeeper.net/app/main.js` (Cloudflare) gegen `curl -sI http://localhost:8080/app/main.js` im Pod (`kubectl exec`).
- **Lange KI-Antworten:** Cloudflare bricht Antworten ohne Daten nach 100 s ab, der Ingress nach 3600 s. Lange Server-Aufrufe darum als SSE mit Keep-Alive senden (Story-Check: `wait` alle 10 s). Der Pod braucht ausgehend `api.anthropic.com` und `api.openai.com`.
- **KI-Schlüssel nach Deploy weg:** BYOK-Schlüssel liegen nur im Speicher; jeder Redeploy oder Neustart trennt alle DMs (gewollt).
- **Schema-Änderungen:** Hibernate `update` vergrößert keine Spalten und löscht nichts. Längere Spalten brauchen eine Startup-Migration wie `CampaignStoryColumnMigration`.
