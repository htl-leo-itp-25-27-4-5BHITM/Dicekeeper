---
titel: Kubernetes-DevBox
stand: 2026-12-18
code: [devbox, k8s/devbox, scripts/devbox.sh, .github/workflows/devbox.yml]
quellen: [docs/development-box.md, openspec/specs/development-workspace/spec.md]
---
# Kubernetes-DevBox

Dauerhafte Entwicklungsumgebung `dicekeeper-devbox` im Namespace `student-it200233`, getrennt von `dicekeeper-dev`.

- Image `ghcr.io/htl-leo-itp-25-27-4-5bhitm/dicekeeper-devbox`, gebaut von `devbox.yml` (linux/amd64, Tags SHA + `development`).
- Init-Container klont `develop` nach `/workspace/dicekeeper`, aber nur beim ersten Start. Danach bleibt alles unangetastet. Liegt dort kein Git-Checkout, schlägt der Start sichtbar fehl.
- Läuft als UID/GID 10001, Root-Dateisystem read-only. Persistent: `/workspace` (Caches in `/workspace/.cache`, `/workspace/.home`).
- Braucht die Secrets `dicekeeper-dev-db-secret`, `dicekeeper-dev-secret`, `ghcr-pull-secret`.
- In der Box: `verify-devbox-toolchain`, `start-dicekeeper-dev` (Quarkus auf 0.0.0.0, Debug 5005, ohne Port-Forwards).
- Von außen: `./scripts/devbox.sh -n student-it200233 shell|status|port-forward|validate`.

Git-Schreibrechte, Recovery und Rollback: `docs/development-box.md`.
