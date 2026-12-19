# Dicekeeper – Phase 9.5 technischer Statusbericht

Stand: 2026-12-19
Branch: `codex/redesign/integration`
Status: technische Quality Gates bestanden, weiterhin `REVIEW` für persönliche/live Abnahme; kein Merge nach `main`, kein produktives Deployment.

## Ergebnis

Die lokale technische QA wurde erweitert und die nachweislich lösbaren Befunde wurden korrigiert. Die Accessibility-Prüfung läuft jetzt als reproduzierbarer axe-Lauf im Quality-Workflow. Die vier bisher dokumentierten Entwicklungs-/Test-Risiken wurden durch kontrollierte Updates beseitigt. Unabhängige Arbeitsbaumänderungen und Lockfile-Änderungen außerhalb dieses Scopes wurden nicht überschrieben.

## Abhängigkeiten und B-12

Der bisherige vollständige Audit hatte vier Risiken im Dev-/Test-Stack: zwei moderate `@vitest/mocker`-Befunde sowie transitive `ws`- und Vite-Befunde. Durch das kontrollierte Update wurden `vitest` auf `4.1.12`, Vite im Lockfile auf `8.4.4` und `ws` auf `8.23.4` aktualisiert. `axe-core` wurde in Version `4.14.1` als reproduzierbare Audit-Abhängigkeit ergänzt.

Nachweis:

- `npm ci --ignore-scripts --legacy-peer-deps` erfolgreich.
- `npm audit --audit-level=moderate` meldet 0 Schwachstellen.
- `npm audit --omit=dev --audit-level=moderate` meldet 0 Schwachstellen.
- Die unabhängigen `libc`-Metadatenänderungen im Lockfile wurden nicht zurückgesetzt.

GitHub zeigt beim Push weiterhin drei Dependabot-Warnungen für den Default-Branch. Diese Warnungen konnten über die verfügbaren Repository-Schnittstellen nicht einzeln aufgelöst werden und sind nicht identisch mit dem erfolgreichen Audit dieses Integrationsbranches. Der Default-Branch muss nach autorisiertem Merge beziehungsweise Alert-Refresh separat geprüft werden.

B-12 ist damit für den aktuellen Dev-/Test-Stack technisch gelöst. Der finale Remote-Lauf `50489997227` ist vollständig erfolgreich; neue Produktionsrisiken werden aus diesem Audit nicht abgeleitet.

## Testnachweise

| Prüfung | Ergebnis |
|---|---|
| JavaScript/Vitest | 18 Dateien, 102/102 Tests bestanden; Vitest 4.1.12 |
| Browser-E2E | 32/32 bestanden, seriell mit einem Worker |
| axe | 13 Routen, 0 Violations |
| Maven/Quarkus Tests | bestanden mit `./mvnw -q -P '!dev' test` |
| Produktionspaket | bestanden mit PostgreSQL-Datasource-Property und übersprungenen Tests |
| Keycloak Theme Validator | 6/6 bestanden |
| Keycloak Realm-Verifier | 5/5 bestanden |
| Account-Deletion-Konfiguration | bestanden |
| Edge-Routing | 5 Ingress-/Routen-Mappings validiert |
| Kubernetes-Manifeste | `kubectl apply --dry-run=client` bestanden |
| Visual Evidence | 78 Screenshots, 0 Pageerrors, 0 Überläufe |

Der Browsernachweis deckt unter kontrollierten Fixtures unter anderem Docking, Tabs, Splitter, Layout-Presets, Rollenrouten, Karten-/Würfel-/Chat-/Entscheidungsflächen, Auth-Reise und die lokale Live-Session-Partial-Snapshot-/Reauth-Logik ab. Ein externer produktiver SSE-/OIDC-Test wurde nicht als bestanden behauptet.

## Accessibility

`npm run audit:axe` prüft 13 repräsentative Routen mit `axe-core 4.14.1` und beendet sich mit 0 Verstößen. Dabei wurden nachgewiesene Probleme an Fokus/Inert-Verhalten, verschachtelten interaktiven Kampagnen-/Spielerzeilen, Schrittindikatoren, Scrollregionen sowie Kontrastflächen korrigiert. Die korrigierten Testverträge prüfen weiterhin Tastaturauslösung, zugängliche Namen und semantische Gruppen.

Die folgenden manuellen Prüfungen waren in der verfügbaren Umgebung nicht ausführbar und bleiben offen: NVDA/JAWS/VoiceOver mit echtem Screenreader, vollständige manuelle Tastaturprüfung jedes Dialogzustands und Kontrastmessung jedes Textes direkt auf allen dynamischen Bildhintergründen. Der Chromium-Accessibility-Tree und der automatisierte axe-Lauf sind hierfür kein Ersatz.

## CI/CD

Der bisherige Remote-Lauf `50456845927` bestätigte Frontend-/Browser-Schritte, scheiterte aber im Backend an der Entwicklungsprofil-Portweiterleitung zu `svc/postgres` (`localhost:8080 connection refused`). Das war ein Workflowfehler: CI verwendete das im Commit vorhandene Dev-Profil.

Der Quality-Workflow wurde korrigiert:

- Backend verwendet nun ausdrücklich `./mvnw -q -P '!dev' test`.
- Der axe-Lauf ist als eigener Quality-Schritt enthalten.
- Produktionspaket und nicht pushende Container-Builds bleiben im Workflow.

Der finale Remote-Lauf `50489997227` auf Commit `bc06a09565a0a59c46a69f8464c20dba0d8f80bd` ist vollständig erfolgreich. Backend-Tests, Produktionspaket, Frontend-/Browser-/axe-/Keycloak-/Production-Audit, clusterunabhängige Manifestvalidierung und die beiden nicht pushenden Container-Builds bestanden. Der Quality-Workflow ist damit technisch nachgewiesen; Live-/Deployment-Gates bleiben separat `REVIEW`.

Lokale Docker- und Keycloak-Image-Builds konnten nicht ausgeführt werden, weil der Docker-Daemon nicht erreichbar war (`dockerDesktopLinuxEngine`). Das ist kein übersprungener Sicherheitscheck, sondern ein dokumentierter Umgebungsblocker.

## Deployment-/LeoCloud-/Kubernetes-Audit

Read-only geprüft wurden Workflow und Manifeste; kein produktiver Deploy- oder Rollout-Befehl wurde ausgeführt.

- App- und Imagor-Ingress verwenden die vorgesehenen Rewrite-Ziele.
- SSE wird durch deaktiviertes Ingress-Proxy-Buffering, HTTP/1.1 und 3600-Sekunden-Timeouts unterstützt.
- App-Readiness/Liveness zeigen auf `/q/health/ready` und `/q/health/live`.
- DB-, OIDC- und Imagor-Werte werden als Laufzeit-/Secret-Konfiguration geführt.
- Die Produktions- und Entwicklungsmanifeste bestehen den Client-Dry-Run.
- Keycloak aktiviert den Management-Port 9000 mit `/health/ready`- und `/health/live`-Probes.
- Imagor ist in Produktion und Dev auf `1.10.6` mit dem verifizierten Multi-Arch-Manifest-Digest `sha256:a0d9b19ad001212f46421a16b5e17a29525de2735c7b58bbcdace0ac9131142e` gepinnt.
- Getrackte Secret-Beispiele enthalten nur `REPLACE_WITH_*`-Platzhalter; der Deployment-Workflow bleibt die einzige vorgesehene Quelle für Laufzeit-Secrets.
- Der bestätigungspflichtige Rollback-Helper `scripts/rollback-kubernetes-release.sh` ist vorbereitet.
- `npm run verify:deployment-manifests` validiert die Manifeste, Probes, Image-Pins und Secret-Platzhalter statisch.
- `verify:oidc-boundary` bleibt wegen fehlendem autorisiertem `DICEKEEPER_BOUNDARY_TOKEN_LIFETIME_SECONDS` blockiert.
- Der Live-Cluster konnte nicht geprüft werden, weil keine gültigen Cluster-Credentials/Serververbindung verfügbar sind.

Verbleibende Release-Risiken:

1. Die neuen Keycloak-Probes, der Imagor-Pin und der Rollback-Helper konnten mangels autorisiertem Cluster nicht gegen einen Live-Rollout ausgeführt werden.
2. Der Default-Branch weist laut GitHub weiterhin drei Dependabot-Warnungen auf.
3. Ein Rollback kann keine inkompatiblen Datenbankmigrationen rückgängig machen.

Diese Punkte wurden nicht eigenmächtig in Infrastruktur oder Produktionskonfiguration geändert.

## Offene Blocker

- **B-12:** lokaler Dependency-Teil gelöst; Remote-CI-Nachlauf nach Push noch erforderlich.
- **B-24:** autorisierte OIDC-Grenzparameter und Testzugang fehlen.
- **B-25:** Docker-Daemon nicht erreichbar; lokale Container-Builds bleiben offen, obwohl der nicht pushende Remote-CI-Containerlauf bestanden ist.
- **B-27:** kein autorisierter Live-LeoCloud/Kubernetes-Zugriff für Pod-/Rollout-/SSE-Abnahme.
- **B-28:** Statische Release-Härtung ist umgesetzt und validiert; Live-Rollout, Probe-Verhalten und tatsächliches Rollback bleiben mangels Clusterzugriff offen.
- **B-30:** GitHub meldet weiterhin drei Dependabot-Warnungen auf dem Default-Branch; die genaue Alert-Liste ist in dieser Umgebung nicht verfügbar. Nach autorisiertem Merge ist der Default-Branch separat zu aktualisieren und zu auditieren.
- **Screenreader:** manueller NVDA/JAWS/VoiceOver-Test ist in dieser Umgebung nicht ausführbar.
- **Persönliche Endabnahme:** nicht technisch vorweggenommen; nicht persönlich geprüfte Ansichten bleiben `REVIEW`.

## Review-Galerie

Zentrale Galerie: `docs/redesign/management/reports/phase-7-autonomous-review-gallery-2026-12-18.html`
Phase-9.5-Matrix: `docs/redesign/management/reports/screenshots/phase-9-5-technical-2026-12-19/manifest.json`
axe-Nachweis: `docs/redesign/management/reports/axe-audit-2026-12-19.md`

Die Galerie enthält keine Zugangsdaten. Alle visuellen und technischen Ergebnisse sind lokale beziehungsweise statische Nachweise.
