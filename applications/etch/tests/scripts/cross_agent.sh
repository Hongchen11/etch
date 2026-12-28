#!/usr/bin/env bash
set -euo pipefail

repository="$(cd "$(dirname "${BASH_SOURCE[0]}")/../../../.." && pwd)"
etch="${ETCH_BIN:-$repository/build/etch}"
workspace="$(mktemp -d "${TMPDIR:-/tmp}/etch-agents-XXXXXX")"
trap 'rm -rf "$workspace"' EXIT
export HOME="$workspace/home"
export ETCH_DATABASE="$workspace/store/etch.db"
project="$workspace/shop"
versions_per_agent=20
mkdir -p "$HOME" "$project"

fail() {
    echo "FAIL: $1" >&2
    exit 1
}

initialize() {
    printf '{"jsonrpc":"2.0","id":0,"method":"initialize","params":{"protocolVersion":"2025-06-18","clientInfo":{"name":"%s"}}}\n' "$1"
}

call() {
    printf '{"jsonrpc":"2.0","id":1,"method":"tools/call","params":{"name":"%s","arguments":%s}}\n' "$1" "$2"
}

save() {
    call etch_save "{\"title\":\"$1\",\"body\":\"$2\"}"
}

coproc agent_a { "$etch" mcp --project "$project"; }

ask_agent_a() {
    printf '%s\n' "$1" >&"${agent_a[1]}"
    IFS= read -r reply <&"${agent_a[0]}"
}

ask_agent_a "$(initialize claude-code)"
ask_agent_a "$(save "api port" "the api listens on 3000")"
grep -q 'saved #1' <<<"$reply" || fail "agent A could not save: $reply"

reply="$({ initialize codex-mcp-client; save "api port" "the api listens on 4000"; } | "$etch" mcp --project "$project")"
grep -q 'saved #2, replaced #1' <<<"$reply" || fail "agent B did not replace the value: $reply"

ask_agent_a "$(call etch_search '{"query":"api port"}')"
grep -q '4000' <<<"$reply" || fail "agent A does not see the new value: $reply"
grep -q '3000' <<<"$reply" && fail "agent A still sees the old value: $reply"
grep -q '(replaces #1)' <<<"$reply" || fail "the hit does not mark what it replaced: $reply"

ask_agent_a "$(call etch_context '{"id":2}')"
grep -q '3000' <<<"$reply" || fail "agent A cannot read what was replaced: $reply"

history="$("$etch" show 2 --project "$project")"
grep -q 'by codex' <<<"$history" || fail "the new version is not attributed to Codex: $history"
grep -q '#1 .* by claude-code: api port' <<<"$history" || fail "the history lost the old version: $history"

write_versions() {
    {
        initialize "$1"
        for number in $(seq 1 "$versions_per_agent"); do save "queue backend" "$1 version $number"; done
    } | "$etch" mcp --project "$project" >"$workspace/$1.replies"
}

write_versions claude-code &
first_writer=$!
write_versions codex-mcp-client &
second_writer=$!
wait "$first_writer" "$second_writer"

saved="$(cat "$workspace"/*.replies | grep -c 'saved #' || true)"
[ "$saved" -eq "$((versions_per_agent * 2))" ] || fail "only $saved concurrent saves succeeded"
current="$("$etch" list --project "$project" | grep -c 'queue backend' || true)"
[ "$current" -eq 1 ] || fail "$current current memories share a title"
current_id="$("$etch" list --project "$project" | awk '/queue backend/ { print $1 }')"
older="$("$etch" show "$current_id" --project "$project" | grep -c ': queue backend' || true)"
[ "$older" -eq "$((versions_per_agent * 2 - 1))" ] || fail "the history holds $older older versions"

exec {agent_a[1]}>&-
echo "PASS: two agents, $saved concurrent saves, one current version"
