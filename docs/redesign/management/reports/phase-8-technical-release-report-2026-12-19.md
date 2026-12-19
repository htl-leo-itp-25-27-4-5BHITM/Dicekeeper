# Dicekeeper – Phase 8 technischer Release- und QA-Bericht

**Datum:** 2026-12-19
**Branch:** `codex/redesign/integration`
**Status:** Release Candidate technisch vorbereitet; persönliche Gesamtfreigabe bleibt offen

## Umfang

Phase 7 wurde technisch weiter geprüft, ohne persönlich freigegebene Gestaltung grundlegend zu verändern. Die noch nicht persönlich geprüften Ansichten bleiben `REVIEW`. Phase 8 umfasst funktionale Regression, Performance, Accessibility-Nachweise, technische Bereinigung, Security-/Dependency-Analyse, CI/CD-Vorbereitung und Dokumentation.

## Ausgeführte Nachweise

| Bereich | Ergebnis |
|---|---|
| JavaScript/Vitest | 102/102 bestanden |
| Browser-E2E | 32/32 bestanden mit einem Worker; ein paralleler 32er-Lauf hatte zwei Ressourcen-/Session-Timeouts, die seriell reproduzierbar nicht auftraten |
| Maven/Quarkus-Test | bestanden |
| Produktionspaket | bestanden mit expliziter `-Dquarkus.datasource.db-kind=postgresql`-Property |
| Keycloak-Theme-Validator | 6/6 bestanden |
| Realm-Verifier | 5/5 bestanden |
| Account-Deletion-Konfiguration | bestanden |
| Produktions-Dependency-Audit | 0 Schwachstellen mit `npm audit --omit=dev` |
| Visual-/Responsive-Matrix | bestehender Phase-7-Nachweis: 78 Zustände, 0 Pageerrors, 0 horizontale Überläufe |

## Performance

Die statische Browsermessung bei 390 × 844 Pixeln lief ohne Pageerrors:

| Route | Ressourcen | dekodierte Bytes | FCP | Load |
|---|---:|---:|---:|---:|
| `/` | 48 | ca. 7,21 MB | 280 ms | 460 ms |
| `/guide` | 41 | ca. 2,49 MB | 248 ms | 305 ms |
| `/campaigns` | 43 | ca. 3,33 MB | 220 ms | 148 ms |

Die globale Legacy-Anforderung von `app/images/Background-green.png` (ca. 4,4 MB) wurde entfernt. Die migrierten Seiten setzen ihre freigegebenen Hintergründe scoped selbst. Weitere große, gestalterisch verwendete Assets bleiben bewusst erhalten; eine verlustbehaftete Neucodierung wurde wegen visueller Regressionen nicht durchgeführt.

## Accessibility

Automatisiert/browsernah nachgewiesen sind die vorhandenen Landmark-, Control-, Label-, Dialog-, Fokus-, Reduced-Motion- und Responsive-Verträge aus der Phase-7-Suite. Ein echter Screenreader-Lauf und ein vollständiger axe-Lauf mit produktivem Auth-Kontext wurden nicht durchgeführt und bleiben ausdrücklich offen.

## Security und Abhängigkeiten

Der Produktionsaudit ist sauber. Der vollständige Audit meldet weiterhin vier Dev-/Test-Risiken: zwei moderate `@vitest/mocker`-Advisories, ein hohes `ws`-Risiko und ein kritisches Vite-Devserver-Risiko. Das Update wurde nicht erzwungen, weil `package-lock.json` unabhängige Arbeitsbaumänderungen enthält und die aktuelle Vitest-Range verlassen würde. Ein isolierter Dependency-Branch mit vollständiger Regression ist erforderlich.

## Build und CI/CD

- `Dockerfile` baut das Quarkus-Produktionspaket nun unabhängig von lokalen Maven-Profilen mit dem PostgreSQL-Datasource-Kind.
- `.github/workflows/quality.yml` prüft Frontend, Browser, Keycloak-Theme, Maven, Produktionspaket und nicht pushende Docker-/Keycloak-Images.
- Der vorhandene Deployment-Workflow bleibt auf `main`/`develop` und autorisierte Secrets/Kubernetes-Rechte begrenzt.
- Ein lokaler Docker-Daemon war in dieser Umgebung nicht erreichbar; die Container-Builds sind deshalb lokal nicht bestanden behauptet, sondern als CI-Quality-Gate vorbereitet.
- Kein produktives Deployment und kein Merge nach `main` wurde ausgelöst.

## Nicht ausführbare Abnahmen

- OIDC-Refresh-Grenztest: ohne freigegebene `DICEKEEPER_BOUNDARY_TOKEN_LIFETIME_SECONDS`-Konfiguration absichtlich nicht ausführbar.
- Live-Keycloak-, produktive SSE-/Multiplayer- und Kubernetes-Abnahme: keine autorisierten produktiven Zugangsdaten bzw. Clusterrechte vorhanden.
- Screenreader-/axe-Abnahme: in dieser Umgebung nicht ausgeführt.
- Docker-Image-Build: lokaler Docker-Daemon nicht erreichbar; CI-Workflow prüft ihn bei verfügbarer Runner-Infrastruktur.

## Release-Candidate-Status

Der aktuelle Integrationsbranch ist ein technischer Release Candidate, nicht die persönliche Gesamtfreigabe. Die Phase-7-Ansichten bleiben gemäß Management-Dokumentation auf `REVIEW`; Phase 9 ist für die persönliche Gesamtprüfung vorgesehen.

## Persönliche Abnahmecheckliste

- [ ] Review-Galerie öffnen und alle neuen Ansichten prüfen
- [ ] Profil, Bücher und Charakterflüsse persönlich prüfen
- [ ] GM-Docking, Tabs, Splitter und Presets bedienen
- [ ] Player-/Table-Ansicht mit realen Daten prüfen
- [ ] Registrierung, Recovery, Verify und Fehlerzustände prüfen
- [ ] Responsive Prüfung auf 1920, 1440, 1366, 1024, 768, 390 und 320 px
- [ ] Live-Keycloak-/SSE-/Deployment-Gates bestätigen
- [ ] Dependency-Update B-12 entscheiden

## Verweise

- [Zentrale Review-Galerie](phase-7-autonomous-review-gallery-2026-12-18.html)
- [Phase-7-Bericht](phase-7-autonomous-technical-report-2026-12-18.md)
- [Phase-7-Screenshot-Matrix](screenshots/phase-7-autonomous-2026-12-18/manifest.json)
