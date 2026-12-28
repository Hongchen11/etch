#!/usr/bin/env bash
# usage: read_paths_never_sync.sh <etch binary>
set -euo pipefail

etch="$(realpath "$1")"
command -v strace >/dev/null || { echo "strace is not installed, skipped"; exit 0; }

work="$(mktemp -d)"
trap 'rm -rf "$work"' EXIT
export HOME="$work"
mkdir -p "$work/project/.git"
cd "$work/project"

hook() { echo "{\"session_id\":\"$2\",\"cwd\":\"$work/project\"$3}" | "$etch" hook "$1" >/dev/null; }

hook UserPromptSubmit s1 ',"prompt":"never use npm here, always pnpm"'
hook Stop s1 ',"last_assistant_message":"Understood, pnpm it is."'

syncs=0
check() {
  local name="$1"
  shift
  strace -f -o "$work/trace" -e trace=fsync,fdatasync,msync,sync_file_range,sync,syncfs "$@" >/dev/null
  if grep -qE '(sync|syncfs|sync_file_range)\(' "$work/trace"; then
    echo "$name waits for the disk:"
    grep -E 'sync' "$work/trace"
    syncs=1
  fi
}

payload() { echo "{\"session_id\":\"s2\",\"cwd\":\"$work/project\"$1}" >"$work/payload.json"; }
check_hook() {
  payload "$2"
  check "hook $1" "$etch" hook "$1" <"$work/payload.json"
}

check_hook SessionStart ''
check_hook UserPromptSubmit ',"prompt":"add pagination"'
check_hook PostToolUse ',"tool_name":"Edit","tool_input":{"file_path":"a.ts"}'
check search "$etch" search pnpm
check context "$etch" context
check list "$etch" list
check show "$etch" show 1
printf '%s\n' '{"jsonrpc":"2.0","id":1,"method":"tools/call","params":{"name":"etch_search","arguments":{"query":"pnpm"}}}' \
  '{"jsonrpc":"2.0","id":2,"method":"tools/call","params":{"name":"etch_context","arguments":{}}}' >"$work/requests.jsonl"
check mcp "$etch" mcp <"$work/requests.jsonl"

[ "$syncs" -eq 0 ] && echo "no read path waits for the disk"
