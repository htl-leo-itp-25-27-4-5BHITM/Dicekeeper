#!/usr/bin/env bash
set -euo pipefail

project_path="${DICEKEEPER_WSL_PROJECT_PATH:-/home/tanja/Dicekeeper}"
log_path="${DICEKEEPER_QUARKUS_LOG:-/tmp/dicekeeper-quarkus-dev.log}"

cd "$project_path"

if curl --silent --fail --max-time 3 http://localhost:8080/q/health >/dev/null 2>&1; then
  echo "Quarkus already responds on localhost:8080"
  exit 0
fi

exec env \
  DEV_KEYCLOAK_AUTH_SERVER_URL="${DEV_KEYCLOAK_AUTH_SERVER_URL:-http://localhost:8180/realms/dicekeeper}" \
  KEYCLOAK_CLIENT_ID="${KEYCLOAK_CLIENT_ID:-dicekeeper-web}" \
  KEYCLOAK_CLIENT_SECRET="${KEYCLOAK_CLIENT_SECRET:-LocalClient-Redesign-2026!}" \
  KEYCLOAK_STATE_SECRET="${KEYCLOAK_STATE_SECRET:-local-dicekeeper-state-secret-2026-12-17}" \
  ./mvnw quarkus:dev -Dquarkus.http.port="${DICEKEEPER_APP_PORT:-8080}" \
  >"$log_path" 2>&1 < /dev/null
