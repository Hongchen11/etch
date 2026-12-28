#!/usr/bin/env bash
# drives the real binary: which folders share memory, and that agents in one folder do
set -euo pipefail

repository="$(cd "$(dirname "${BASH_SOURCE[0]}")/../../../.." && pwd)"
etch="${ETCH_BIN:-$repository/build/etch}"
workspace="$(mktemp -d "${TMPDIR:-/tmp}/etch-projects-XXXXXX")"
export HOME="$workspace/home"
unset ETCH_DATABASE
trap 'rm -rf "$workspace"' EXIT

fail() {
    echo "FAIL: $1" >&2
    exit 1
}

send_hook() {
    local agent="$1" event="$2" folder="$3" fields="$4"
    printf '{"session_id":"%s-%s","cwd":"%s"%s}' "$agent" "${folder##*/}" "$folder" "$fields" |
        (cd "$workspace" && "$etch" hook "$event" --agent "$agent") >/dev/null
}

teach_rule() {
    local agent="$1" folder="$2" word="$3"
    send_hook "$agent" UserPromptSubmit "$folder" ",\"prompt\":\"never use $word here, it is forbidden\""
    send_hook "$agent" Stop "$folder" ',"last_assistant_message":"Understood, I will not use it in this project."'
}

# the way an agent searches: the MCP server, started in the folder it works in
search_from() {
    local folder="$1" query="$2"
    printf '{"jsonrpc":"2.0","id":1,"method":"tools/call","params":{"name":"etch_search","arguments":{"query":"%s"}}}\n' "$query" |
        (cd "$folder" && "$etch" mcp)
}

expect_found() {
    grep -q "$2" <<<"$(search_from "$1" "$2")" || fail "$3"
}

expect_hidden() {
    if grep -q "$2" <<<"$(search_from "$1" forbidden)"; then fail "$3"; fi
}

[ -x "$etch" ] || fail "no binary at $etch, run: blood build etch.main -o build/etch"

mkdir -p "$HOME" "$workspace/shop/apps/web" "$workspace/blog" "$workspace/notes"
for folder in shop blog; do
    git -C "$workspace/$folder" init --quiet
    git -C "$workspace/$folder" -c user.name=test -c user.email=test@localhost commit --quiet --allow-empty -m start
done
git -C "$workspace/shop" worktree add --quiet "$workspace/shop-fix" -b fix
ln -s "$workspace/shop" "$workspace/shop-link"

teach_rule claude-code "$workspace/shop" walrusdb
teach_rule codex "$workspace/shop/apps/web" otterqueue
teach_rule claude-code "$workspace/blog" heronmail
teach_rule codex "$workspace/notes" lynxcache

for folder in shop shop/apps/web shop-fix shop-link; do
    expect_found "$workspace/$folder" walrusdb "$folder does not see the Claude Code rule of the repository"
    expect_found "$workspace/$folder" otterqueue "$folder does not see the Codex rule of the repository"
done
expect_hidden "$workspace/blog" walrusdb "another repository sees the rules of shop"
expect_hidden "$workspace/shop" heronmail "shop sees the rules of another repository"
expect_hidden "$workspace/shop" lynxcache "shop sees the rules of a plain folder"
expect_found "$workspace/notes" lynxcache "a folder without git does not keep its memory"
expect_hidden "$workspace/notes" walrusdb "a folder without git sees a repository"

send_hook codex UserPromptSubmit "$workspace/shop-link" ',"prompt":"never use badgerlog here, it is forbidden"'
send_hook codex Stop "$workspace/shop-link" ',"last_assistant_message":"Understood, I will not use it in this project."'
expect_found "$workspace/shop" badgerlog "a repository opened through a link has its own memory"

echo "PASS"
