#!/usr/bin/env bash
set -euo pipefail

profile_dir=$(cd -- "$(dirname -- "${BASH_SOURCE[0]}")" && pwd)
codex_cli=${DICEKEEPER_CODEX_CLI:-"$HOME/.local/share/dicekeeper-codex/0.179.0/bin/codex"}
if [[ ! -x "$codex_cli" ]]; then
  printf 'Codex CLI fehlt unter %s.\n' "$codex_cli" >&2
  exit 1
fi

# The Kubernetes workspace is shared. Keep both OAuth sessions in pod RAM.
session_dir=$(mktemp -d /dev/shm/dicekeeper-codex-mcp.XXXXXXXX)
trap 'rm -rf -- "$session_dir"' EXIT
trap 'exit 130' INT
trap 'exit 143' HUP TERM
cp -- "$profile_dir/codex-dm.toml" "$session_dir/config.toml"
cd "$session_dir"

run_codex() {
  env -i HOME="$session_dir" CODEX_HOME="$session_dir" \
    PATH=/usr/local/bin:/usr/bin:/bin TERM="${TERM:-xterm}" "$codex_cli" "$@"
}

if [[ "${1:-}" == --check ]]; then
  run_codex mcp get dicekeeper --json
  exit
fi

run_codex login --device-auth
run_codex login status
printf '%s\n' \
  'Dicekeeper-Login: Die Weiterleitungs-URL muss mit http://127.0.0.1: beginnen.' \
  'Falls der Browser https:// daraus macht, ändere beim Einfügen nur https:// zu http://.' >&2
run_codex mcp login dicekeeper --no-browser
run_codex exec --strict-config --json --ephemeral --skip-git-repo-check \
  'Call the Dicekeeper list_my_campaigns tool exactly once. Reply OK if it succeeds, even if the list is empty. Do not output campaign details or use other tools.' \
  | jq -e -s '
    (any(.[]; .type == "item.completed" and .item.type == "mcp_tool_call" and
      .item.server == "dicekeeper" and .item.tool == "list_my_campaigns" and
      .item.status == "completed" and .item.error == null and .item.result != null)) and
    (any(.[]; .type == "turn.completed"))
    | if . then "Dicekeeper MCP: list_my_campaigns erfolgreich." else error("Dicekeeper MCP: kein erfolgreicher Tool-Aufruf.") end
  ' -r
