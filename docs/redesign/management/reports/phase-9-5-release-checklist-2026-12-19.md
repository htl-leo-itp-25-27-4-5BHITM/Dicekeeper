# Dicekeeper – Release- und Deployment-Checkliste

Stand: 2026-12-19
Geltungsbereich: technischer Release Candidate, kein produktiver Deploy und kein Merge nach `main`.

## 0. Freigaben und Voraussetzungen

- [ ] Persönliche visuelle Gesamtabnahme ist erteilt.
- [ ] Release-Owner bestätigt Zielbranch und Wartungsfenster.
- [ ] Branch-Schutz und erforderliche Review- beziehungsweise Merge-Berechtigung sind aktiv.
- [ ] GitHub Actions darf GHCR-Images schreiben (`packages: write`).
- [ ] Autorisierter Kubernetes-Kontext und Namespace `student-it200233` sind verfügbar.
- [ ] `KUBECONFIG` ist als geschütztes GitHub Secret hinterlegt.
- [ ] Produktionssecrets sind ausschließlich im Secret Manager/GitHub hinterlegt: `DB_USERNAME`, `DB_PASSWORD`, `KEYCLOAK_AUTH_SERVER_URL`, `KEYCLOAK_CLIENT_ID`, `KEYCLOAK_CLIENT_SECRET`, `KEYCLOAK_STATE_SECRET`, `IMAGOR_SECRET`.
- [ ] `ACCOUNT_DELETION_ENABLED` ist als Repository-Variable explizit `true` oder `false` gesetzt.
- [ ] OIDC-Grenzparameter sind freigegeben und dokumentiert: `DICEKEEPER_BOUNDARY_TOKEN_LIFETIME_SECONDS`, `DICEKEEPER_BOUNDARY_WAIT_SECONDS`, `DICEKEEPER_BOUNDARY_PROTECTED_PATH`, Testkonten und erlaubte Host-Resolver-Regeln.

## 1. Vorab-Gates

- [ ] `npm ci --ignore-scripts --legacy-peer-deps`
- [ ] `npm run test:js`
- [ ] `npm run test:browser -- --workers=1`
- [ ] `npm run audit:axe`
- [ ] `npm audit --audit-level=moderate`
- [ ] `npm audit --omit=dev --audit-level=moderate`
- [ ] `./mvnw -q -P '!dev' test`
- [ ] Produktionspaket und beide Container-Builds im Quality-Workflow bestanden.
- [ ] `npm run verify:deployment-manifests`
- [ ] `scripts/validate-edge-routing.sh`
- [ ] Kubernetes-Server-Dry-Run im Zielcluster bestanden.
- [ ] Release-Commit und alle Image-SHAs sind dokumentiert.

## 2. Deployment-Reihenfolge

1. Release-Commit und Image-SHAs aus dem erfolgreichen CI-Lauf festhalten.
2. Datenbank-, App- und Imagor-Secrets über den geschützten Deployment-Workflow aktualisieren.
3. Keycloak-Service und Keycloak-Deployment anwenden; Keycloak-Rollout und Healthchecks abwarten.
4. PVC, Imagor-Service und digest-gepinntes Imagor-Deployment anwenden.
5. App-Service und das auf den Release-SHA gesetzte Dicekeeper-Deployment anwenden.
6. Ingress statisch beziehungsweise per Server-Dry-Run prüfen und anwenden.
7. Rollout-Status für `keycloak`, `imagor` und `dicekeeper` prüfen.
8. Erst danach Smoke-, Auth- und SSE-Tests gegen die freigegebenen Hosts ausführen.
9. Optional den Cloudflare-Cache ausschließlich über die autorisierte Workflow-Konfiguration leeren.

Die Datei `k8s/secret.yaml` sowie `k8s/secrets.example.yaml` sind ausschließlich Beispiele und werden nicht als Produktionsquelle angewendet.

## 3. Healthchecks und technische Smoke-Tests

- [ ] Keycloak: `/health/ready` und `/health/live` am Management-Port 9000.
- [ ] App: `/q/health/ready` und `/q/health/live`.
- [ ] Imagor: TCP-Port 8000, Service-Endpunkt und signierte Bildantwort.
- [ ] OIDC Discovery und Login-Redirect verwenden den freigegebenen Realm/Client.
- [ ] App-Login, Logout, Registrierung und geschützte Route funktionieren.
- [ ] Kampagne, Charakter, Karte, Würfel, Chat und vorhandene Entscheidungen funktionieren.
- [ ] DM-, Player- und Table-Sicht synchronisieren einen kontrollierten Spielzustand.
- [ ] SSE bleibt nach einem kontrollierten Verbindungsabbruch wieder verbunden.
- [ ] Keine neuen 4xx/5xx-, CORS-, CSP-, Asset- oder Healthcheck-Fehler in den Logs.

## 4. Rollback

Vor dem Deploy:

- [ ] `kubectl -n student-it200233 rollout history deployment/keycloak`
- [ ] `kubectl -n student-it200233 rollout history deployment/imagor`
- [ ] `kubectl -n student-it200233 rollout history deployment/dicekeeper`
- [ ] Vorherige funktionierende Image-SHAs und Datenbank-Kompatibilität notiert.

Bei einem fehlgeschlagenen Rollout nur die betroffenen Deployments explizit zurücksetzen:

```bash
ROLLBACK_CONFIRM=YES KUBE_NAMESPACE=student-it200233 \
  bash scripts/rollback-kubernetes-release.sh dicekeeper imagor keycloak
```

Der Helper verlangt absichtlich eine explizite Bestätigung und Deployment-Liste. Nach dem Rollback erneut Healthchecks, Auth und einen kontrollierten SSE-Smoke ausführen. Datenbankmigrationen sind separat zu bewerten; ein Image-Rollback allein macht inkompatible Migrationen nicht rückgängig.

## 5. Verbleibende Risiken

- Live-LeoCloud-/Kubernetes-Zugriff und OIDC-Grenztest waren in dieser Umgebung nicht autorisiert.
- Der Default-Branch weist laut GitHub weiterhin drei Dependabot-Warnungen auf; der Integrationsbranch ist lokal und remote sauber auditiert.
- Persönliche visuelle Endabnahme fehlt.
- Screenreader-Test muss manuell unter Windows durchgeführt werden.
- Ein Rollback kann keine bereits ausgeführten inkompatiblen Datenbankmigrationen rückgängig machen.
