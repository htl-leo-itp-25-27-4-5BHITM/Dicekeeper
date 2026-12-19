#!/usr/bin/env bash
set -Eeuo pipefail

namespace="${KUBE_NAMESPACE:-student-it200233}"

if [[ "${ROLLBACK_CONFIRM:-}" != "YES" ]]; then
  echo "Rollback is intentionally guarded. Set ROLLBACK_CONFIRM=YES and pass explicit deployment names." >&2
  echo "Example: ROLLBACK_CONFIRM=YES KUBE_NAMESPACE=student-it200233 bash scripts/rollback-kubernetes-release.sh dicekeeper imagor keycloak" >&2
  exit 64
fi

if [[ "$#" -eq 0 ]]; then
  echo "Pass at least one deployment name to roll back." >&2
  exit 64
fi

command -v kubectl >/dev/null 2>&1 || { echo "kubectl is required" >&2; exit 127; }

for deployment in "$@"; do
  if [[ ! "$deployment" =~ ^[a-z0-9]([-a-z0-9]*[a-z0-9])?$ ]]; then
    echo "Invalid Kubernetes deployment name: $deployment" >&2
    exit 64
  fi
  kubectl -n "$namespace" get deployment "$deployment" >/dev/null
  kubectl -n "$namespace" rollout undo "deployment/$deployment"
done

for deployment in "$@"; do
  kubectl -n "$namespace" rollout status "deployment/$deployment" --timeout=300s
done

echo "Rollback completed for: $* (namespace: $namespace)"
