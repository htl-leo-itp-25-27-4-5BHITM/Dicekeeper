#!/usr/bin/env bash
set -Eeuo pipefail

ROOT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
command -v kubectl >/dev/null 2>&1 || { echo "kubectl is required" >&2; exit 127; }

manifests=(
  k8s/deployment.yaml
  k8s/service.yaml
  k8s/pvc.yaml
  k8s/keycloak-deployment.yaml
  k8s/keycloak-service.yaml
  k8s/imagor-deployment.yaml
  k8s/imagor-service.yaml
  k8s/ingress.yaml
  k8s/dev/deployment.yaml
  k8s/dev/service.yaml
  k8s/dev/pvc.yaml
  k8s/dev/imagor-deployment.yaml
  k8s/dev/imagor-service.yaml
  k8s/dev/ingress.yaml
  k8s/secrets.example.yaml
)

for manifest in "${manifests[@]}"; do
  file="$ROOT_DIR/$manifest"
  kubectl_output=""
  if kubectl_output="$(kubectl create --dry-run=client --validate=false -f "$file" 2>&1)"; then
    continue
  fi

  if ! grep -Eqi 'connection refused|couldn.t get current server API group list|unable to connect' <<<"$kubectl_output"; then
    echo "$kubectl_output" >&2
    echo "Manifest parsing failed for $manifest" >&2
    exit 1
  fi

  # GitHub Actions has no cluster. Confirm the document has the structural
  # YAML keys before leaving server-side validation to the release workflow.
  grep -q '^apiVersion:' "$file" || { echo "Missing apiVersion in $manifest" >&2; exit 1; }
  grep -q '^kind:' "$file" || { echo "Missing kind in $manifest" >&2; exit 1; }
  grep -q '^metadata:' "$file" || { echo "Missing metadata in $manifest" >&2; exit 1; }
  grep -qE '^  name:' "$file" || { echo "Missing metadata.name in $manifest" >&2; exit 1; }
  if grep -n $'\t' "$file"; then
    echo "Tabs are not allowed in YAML: $manifest" >&2
    exit 1
  fi
done

if grep -R -n --include='*deployment.yaml' 'shumc/imagor:latest' "$ROOT_DIR/k8s"; then
  echo "Imagor must be pinned by version and digest." >&2
  exit 1
fi

for required in \
  'KC_HEALTH_ENABLED' \
  'path: /health/ready' \
  'path: /health/live' \
  'shumc/imagor:1.10.6@sha256:a0d9b19ad001212f46421a16b5e17a29525de2735c7b58bbcdace0ac9131142e'; do
  grep -R -q -- "$required" "$ROOT_DIR/k8s" || {
    echo "Missing deployment hardening marker: $required" >&2
    exit 1
  }
done

if grep -nE 'password: (dicekeeper|keeperofthedice)|KEYCLOAK_CLIENT_SECRET: [^R]' "$ROOT_DIR/k8s/secret.yaml"; then
  echo "Tracked secret example contains a non-placeholder value." >&2
  exit 1
fi

echo "Validated deployment manifests, pinned imagor, Keycloak health probes, and secret placeholders."
