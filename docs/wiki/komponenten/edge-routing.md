---
titel: Öffentliches Edge-Routing
stand: 2026-12-22
code: [k8s/ingress.yaml, k8s/dev/ingress.yaml, ops/nginx, scripts/validate-edge-routing.sh, k8s/deployment.yaml]
quellen: [docs/operations/edge-routing.md, openspec/specs/public-edge-routing/spec.md]
---
# Öffentliches Edge-Routing

Weg: **Cloudflare → VPS (nginx, `ops/nginx`) → LeoCloud-Ingress** auf `it200233.cloud.htl-leonding.ac.at`. Live seit Oktober 2026 (Change archiviert am 2026-10-02). Cloudflare-Einstellung Browser Cache TTL muss „Respect Existing Headers“ sein ([Stolperfalle](../stolperfallen/deployment-und-k8s.md)).

- Hostnamen: `dicekeeper.net`, `auth.dicekeeper.net`, `dev.dicekeeper.net`.
- Ingresses Prod: `dicekeeper-edge-app`, `-imagor`, `-auth`; Dev: `dicekeeper-dev-edge-app`, `-imagor`. Private Präfixe sind nur Routing, keine Absicherung.
- `QUARKUS_HTTP_PROXY_ENABLE_FORWARDED_HOST=false`: Quarkus nimmt den Host aus `upstream-vhost` statt aus `X-Forwarded-Host`.
- Nicht anfassen: Ingresses `dicekeeper`, `dicekeeper-dev` (Rollback) und `dashboard`.
- Die alten ConfigMaps `dicekeeper-edge-*-headers` sind veraltet und dürfen nicht wieder angelegt werden.

Änderungen nur nach Runbook `docs/operations/edge-routing.md` (9 Schritte, 24 h Rollback-Fenster). Prüfen: `scripts/validate-edge-routing.sh`.
