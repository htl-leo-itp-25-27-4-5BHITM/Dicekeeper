# Kubernetes Development Box

The `dicekeeper-devbox` workload is a persistent, non-root development workspace in the
`student-it200233` namespace. Its Deployment and Service are separate from the production
application. The workspace uses production database and Keycloak credentials; starting
Dicekeeper inside it can change live data.

## Prerequisites

- `kubectl` configured for the target cluster and authorized for the namespace.
- The existing `dicekeeper-db-secret` and `dicekeeper-secret` Secrets in that
  namespace. The Devbox GHCR package must be public for anonymous image pulls;
  the Deployment does not use an image pull Secret.
- A published `linux/amd64` image at
  `ghcr.io/htl-leo-itp-25-27-4-5bhitm/dicekeeper-devbox`.
- Browser login through a local port-forward requires a separately approved localhost
  callback on the configured Keycloak client. The production client is not assumed to
  allow that callback.

Select a different namespace by putting `-n NAME` before a helper command or by setting
`DICEKEEPER_DEVBOX_NAMESPACE`.

## Validate and deploy

Validate the manifests without changing the cluster:

```bash
./scripts/devbox.sh -n student-it200233 validate
```

The preferred first deployment is the **Build and Deploy Development Box** GitHub Actions
workflow. It builds `devbox/Dockerfile` for `linux/amd64`, publishes both the commit SHA
and `development` tags, server-side dry-runs only `k8s/devbox/`, substitutes the immutable
commit tag, applies those resources, waits for rollout, and verifies the toolchain.

For an already-published immutable tag, deploy manually from the repository root:

```bash
namespace=student-it200233
image=ghcr.io/htl-leo-itp-25-27-4-5bhitm/dicekeeper-devbox:COMMIT_SHA

kubectl -n "$namespace" apply -f k8s/devbox/pvc.yaml
kubectl -n "$namespace" apply -f k8s/devbox/service.yaml
sed "s|ghcr.io/htl-leo-itp-25-27-4-5bhitm/dicekeeper-devbox:development|$image|g" \
  k8s/devbox/deployment.yaml | kubectl -n "$namespace" apply -f -
kubectl -n "$namespace" rollout status deployment/dicekeeper-devbox --timeout=600s
./scripts/devbox.sh -n "$namespace" status
```

The first init container clones the public `main` branch into
`/workspace/dicekeeper`. On later starts, it detects the existing Git checkout and leaves
all files, local commits, and uncommitted changes untouched. If the checkout path contains
non-Git data, initialization fails visibly instead of overwriting it.

An existing workspace cloned from the former branch stays on that branch after this
change. After saving any local work, switch it to `main` from the workspace shell:

```bash
git -C /workspace/dicekeeper status --short
git -C /workspace/dicekeeper fetch origin main:refs/remotes/origin/main
git -C /workspace/dicekeeper switch -c main --track origin/main
```

## Enter and verify the workspace

```bash
./scripts/devbox.sh -n student-it200233 shell
whoami
id
verify-devbox-toolchain
```

The shell runs as UID/GID `10001`. `/workspace` is the persistent writable volume and
`/tmp` is a pod-local writable volume. The image root filesystem is read-only. Maven,
npm, configuration, home-directory state, and SSH material are placed below
`/workspace/.cache` or `/workspace/.home` so they survive pod replacement.

## Codex mit dem Dicekeeper-MCP testen

Das [Codex-Profil](../devbox/codex-dm.toml) verwendet `https://dicekeeper.net/mcp` und
stellt Codex die lesenden Kampagnen-Tools zur Verfügung. Der ChatGPT-Gerätelogin
autorisiert die Modellanfragen über das Abo. Der zweite Login über Dicekeeper und
Keycloak autorisiert den Zugriff auf die eigenen Kampagnen.

Der Test ist in der laufenden Devbox vorbereitet:

```bash
kubectl --context leocloud -n student-it200233 exec -it \
  deployment/dicekeeper-devbox -c devbox -- \
  bash /workspace/.home/.local/share/dicekeeper-codex/dm/check-codex-mcp.sh
```

Bestätige die Geräteanmeldung im Browser. Öffne anschließend den Keycloak-Link und
füge die vollständige Weiterleitungs-URL ins wartende Terminal ein, auch wenn der
Browser die lokale Rückrufadresse nicht laden kann. Die URL muss mit
`http://127.0.0.1:` beginnen. Falls der Browser auf `https://` umgestellt hat,
ändere beim Einfügen nur das Schema zu `http://`. Port, `/callback` und alle
Parameter gehören zur aktuellen Anmeldung. Falls der Test bereits beendet wurde,
starte ihn neu und verwende die Weiterleitung des neuen Versuchs.

Der Test prüft den erfolgreichen Aufruf von `list_my_campaigns`. Beide Login-Sitzungen
liegen während des Tests im flüchtigen Speicher des Pods und werden beim Beenden entfernt.

Der DM-Chat startet Codex als Subprozess über Standard-Ein- und -Ausgabe. Das Backend kopiert
das Profil für jede Anfrage in ein temporäres `CODEX_HOME` und übergibt zwei kurzlebige
Zugangstoken ausschließlich an diesen Prozess.

| Variable | Herkunft |
| --- | --- |
| `ACCESS_TOKEN` | Der ChatGPT-OAuth-Zugang des DMs mit genehmigter Abo-Nutzung und einem für diesen Zugang verfügbaren Modell. |
| `DICEKEEPER_MCP_ACCESS_TOKEN` | Der Keycloak-Zugang desselben DMs mit Audience `https://dicekeeper.net/mcp` und Scope `dicekeeper:campaigns`. |

```bash
codex app-server --strict-config --listen stdio:// \
  -c 'model_provider="chatgpt_plan"' \
  -c 'mcp_servers.dicekeeper.bearer_token_env_var="DICEKEEPER_MCP_ACCESS_TOKEN"'
```

Die [App-Server-Doku](https://developers.openai.com/siwc/token-sharing-open-source/codex-app-server)
beschreibt die JSON-Nachrichten zum Initialisieren, Starten und Fortsetzen eines Chats.
Für Abo-Nutzung in der gehosteten Dicekeeper-App verweist OpenAI auf die
[Registrierung für Sign in with ChatGPT](https://developers.openai.com/siwc/token-sharing-open-source).

### DM-Chat für einen autorisierten Testbetrieb aktivieren

Der bestehende Dungeon Master Chat sendet Nachrichten an Codex, sobald der Quarkus-Prozess
für die Integration konfiguriert ist. In der Devbox stehen CLI und Profil unter
`/workspace/.home/.local/share/dicekeeper-codex/` bereit. Setze diese Variablen für den
Quarkus-Prozess in derselben Umgebung wie die CLI:

| Variable | Wert |
| --- | --- |
| `DICEKEEPER_DM_CHAT_ENABLED` | `true` |
| `DICEKEEPER_DM_CHAT_EXECUTABLE` | Absoluter Pfad zu `0.179.0/bin/codex`. |
| `DICEKEEPER_DM_CHAT_PROFILE` | Absoluter Pfad zum geprüften Profil `dm/codex-dm.toml`. |
| `DICEKEEPER_DM_CHAT_MODEL` | Modell-ID eines Modells, das die ChatGPT-Freigabe nutzen kann. |
| `DICEKEEPER_DM_CHAT_GRANT_DIRECTORY` | Serververzeichnis mit kurzlebigen ChatGPT-Plan-Freigaben. |
| `DICEKEEPER_MCP_RESOURCE_URL` | MCP-URL, z. B. `https://dicekeeper.net/mcp`. Sie muss mit der Audience im Keycloak-Token übereinstimmen. |
| `QUARKUS_OIDC_AUTHENTICATION_SCOPES` | `openid,profile,email,dicekeeper:campaigns` |

Der Keycloak-Webclient muss den optionalen Scope `dicekeeper:campaigns` mit dem passenden
Audience-Mapper anfordern dürfen. Melde dich danach neu in Dicekeeper an. Das Backend
verwendet das Access-Token der aktuellen Sitzung und prüft bei jedem Chat-Aufruf die
DM-Rolle für die Kampagne.

Stelle eine tatsächlich für Dicekeeper autorisierte ChatGPT-Plan-Freigabe über ein
geschütztes Secret bereit. Das Grant-Verzeichnis enthält pro DM eine Datei `<Keycloak-sub>.json`
mit den Feldern `access_token` und `expires_at` (Unix-Sekunden). Halte sie über den
autorisierten OAuth-Client aktuell. Für die gehostete App sind die OpenAI-Freigabe und
der zugehörige OAuth-Client Voraussetzung. Der CLI-Gerätelogin aus dem vorigen Abschnitt
gilt für die CLI-Testsitzung. Der Chatverlauf bleibt in der geöffneten DM-Ansicht.

## Build and test

Inside the workspace:

```bash
cd /workspace/dicekeeper
./mvnw test
./mvnw package
```

The workspace maps `DEV_DB_USERNAME` and `DEV_DB_PASSWORD` from the production
`dicekeeper-db-secret` and points `DEV_DB_JDBC_URL` at `dicekeeper_prod`. It maps the
OIDC client and state secrets from the production `dicekeeper-secret`. Quarkus schema
generation and SQL load scripts are disabled in this pod, and account deletion remains
disabled. Application code and manual SQL can still write to the production database.
Outside the pod, absent variables keep the existing local defaults.

## Run Quarkus and connect

Inside the workspace, start Quarkus with the image-provided command:

```bash
start-dicekeeper-dev
```

This is equivalent to:

```bash
DICEKEEPER_SKIP_LOCAL_PORT_FORWARDS=1 mvn quarkus:dev \
  -Dquarkus.http.host=0.0.0.0 \
  -Ddebug=5005 \
  -DdebugHost=0.0.0.0 \
  -Dsuspend=n
```

It changes binding only for this in-cluster process. Normal workstation `quarkus:dev`
continues to use localhost and the existing local port-forward startup.

In another terminal, forward both workspace ports:

```bash
./scripts/devbox.sh -n student-it200233 port-forward
curl --fail http://localhost:8080/q/health/ready
```

The application is then at `http://localhost:8080`; attach a Java debugger to
`localhost:5005`. Neither port has a public Ingress. Browser login needs a
browser-reachable Keycloak URL and an approved localhost callback for the client.
The production client's existing callback for `dicekeeper.net` does not provide that.

## Git write credentials

The initial public HTTPS clone needs no credential. Choose a developer-controlled runtime
option only when pushing changes:

- Use a short-lived HTTPS token and Git's in-memory credential cache. Do not put the token
  in the remote URL or a committed file.
- Place a dedicated SSH key below `$HOME/.ssh` at runtime, set file mode `0600`, change the
  remote to the SSH URL, and remove the key when it is no longer needed.
- Use an organization-approved credential helper that stores state under the persistent
  `$HOME` (`/workspace/.home`).

Credential material stored under `/workspace` survives pod replacement and is readable by
anyone who can exec into this development pod. Prefer short-lived, least-privilege
credentials and remove them after use.

## Status, recovery, and rollback

Inspect the workspace without displaying Secret values:

```bash
./scripts/devbox.sh -n student-it200233 status
kubectl -n student-it200233 logs deployment/dicekeeper-devbox -c initialize-workspace
```

If a dependency cache is corrupt, stop the affected build and preserve the old cache while
creating a clean one:

```bash
timestamp="$(date +%Y%m%d-%H%M%S)"
mkdir -p "/workspace/recovery/$timestamp"
mv /workspace/.cache/maven "/workspace/recovery/$timestamp/maven"
mv /workspace/.cache/npm "/workspace/recovery/$timestamp/npm"
mkdir -p /workspace/.cache/maven/repository /workspace/.cache/npm
```

For a fresh checkout without losing work, first rename the existing directory, then
restart the pod so the init container creates a new checkout:

```bash
mv /workspace/dicekeeper "/workspace/dicekeeper.backup-$(date +%Y%m%d-%H%M%S)"
kubectl -n student-it200233 delete pod -l app.kubernetes.io/name=dicekeeper-devbox
```

Remove compute and networking while retaining all persistent source and caches:

```bash
./scripts/devbox.sh -n student-it200233 remove
kubectl -n student-it200233 get pvc dicekeeper-devbox-workspace
```

Reapply the Service and Deployment to restore the workspace. PVC deletion is deliberately
separate and destructive; after backup and explicit confirmation, use:

```bash
./scripts/devbox.sh -n student-it200233 delete-data DELETE-WORKSPACE-DATA
```

## Security boundary

- The pod runs as non-root UID/GID `10001`, drops all Linux capabilities, disallows
  privilege escalation, uses `RuntimeDefault` seccomp, and has a read-only image root.
- Kubernetes does not automatically mount a service-account token. The shell has no
  implicit Kubernetes API credential.
- The pod references production database and Keycloak Secrets. Anyone with exec access
  can read those credentials and reach live data; namespace exec authorization is the
  security boundary. Do not grant workspace access to developers who must not have
  production access.
- There is no Docker daemon, privileged mode, SSH server, public IDE, or workspace
  Ingress. Access is through Kubernetes authorization and explicit local port-forwarding.
- The dedicated workspace PVC is not the application uploads PVC. Normal removal retains
  it; data deletion requires the separate confirmation command above.
