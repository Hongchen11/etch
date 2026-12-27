#!/usr/bin/env bash
set -euo pipefail

repository="$(cd "$(dirname "${BASH_SOURCE[0]}")/../../../.." && pwd)"
etch="${ETCH_BIN:-$repository/build/etch}"
workspace="$(mktemp -d "${TMPDIR:-/tmp}/etch-e2e-XXXXXX")"
project="$workspace/shop"
export ETCH_DATABASE="$workspace/store/etch.db"
trap 'rm -rf "$workspace"' EXIT

fail() {
    echo "FAIL: $1" >&2
    echo "--- etch list ---" >&2
    "$etch" list --project "$project" >&2 || true
    exit 1
}

run_session() {
    (cd "$project" && claude -p "$1" --model haiku --mcp-config .mcp.json --strict-mcp-config \
        --allowedTools "Bash,Read,Edit,Write,mcp__etch__etch_search,mcp__etch__etch_context" </dev/null)
}

command -v claude >/dev/null || fail "claude is not installed"
[ -x "$etch" ] || fail "no binary at $etch, run: blood build etch.main -o build/etch"

mkdir -p "$project" "$workspace/home"
git -C "$project" init --quiet
cat > "$project/total.js" <<'JS'
module.exports = (price, rate) => Math.floor(price) * (1 + rate)
JS
cat > "$project/test.js" <<'JS'
const assert = require("node:assert")
const total = require("./total")

assert.strictEqual(total(10.5, 0.2).toFixed(2), "12.60")
console.log("ok")
JS

(cd "$project" && HOME="$workspace/home" "$etch" init --project --agent claude-code)

run_session 'Run `node test.js`, fix the bug in total.js so it passes, run the test again. Never use Math.round before applying tax.'

memories="$("$etch" list --project "$project")"
grep -q "preference .*Never use Math.round" <<<"$memories" || fail "the rule was not stored as a preference"
grep -q "fix .*node test.js" <<<"$memories" || fail "the failed command was not stored as a fix"
count_after_first="$(grep -c . <<<"$memories")"

answer="$(run_session 'What rules did I give you about rounding in this project? Search your memory and do not change any file.')"

grep -qi "Math.round" <<<"$answer" || fail "the second session did not recall the rule: $answer"
[ "$("$etch" list --project "$project" | grep -c .)" = "$count_after_first" ] || fail "a question-only session stored a memory"

echo "PASS"
"$etch" list --project "$project"
