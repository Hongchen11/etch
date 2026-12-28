#!/usr/bin/env bash
set -euo pipefail

repository="$(cd "$(dirname "${BASH_SOURCE[0]}")/../../../.." && pwd)"
etch="${ETCH_BIN:-$repository/build/etch}"
workspace="$(mktemp -d "${TMPDIR:-/tmp}/etch-guide-XXXXXX")"
export HOME="$workspace/home"
unset ETCH_DATABASE
trap 'rm -rf "$workspace"' EXIT
mkdir -p "$HOME"

fail() {
    echo "FAIL: $1" >&2
    exit 1
}

[ -x "$etch" ] || fail "no binary at $etch, run: blood build etch.main -o build/etch"

guide_files=("$repository/README.md" "$repository"/applications/landing/content/documentation/*.mdx)
invocation_pattern='(^|[^[:alnum:]_-])(npx )?etch(-memory)? [a-z][a-z-]*[^`]*'
documented_invocations="$(grep -hoE "$invocation_pattern" "${guide_files[@]}")"
standalone_options="$(sed -E "s/$invocation_pattern//g" "${guide_files[@]}" | grep -oE -- '--[a-z][a-z-]+' | sort -u || true)"

help_text="$("$etch" --help)"
known_commands="$(sed -nE 's/^  ([a-z][a-z-]*) .*/\1/p' <<<"$help_text")"
known_options="$(grep -oE -- '--[a-z][a-z-]+' <<<"$help_text" | sort -u)"

command_options() {
    local command="$1"
    local command_help
    command_help="$("$etch" "$command" --help)" || fail "etch $command --help failed"
    {
        grep -oE -- '--[a-z][a-z-]+' <<<"$command_help" || true
        printf '%s\n' --database --project
    } | sort -u
}

while IFS= read -r invocation; do
    [ -n "$invocation" ] || continue
    command="$(sed -E 's/.*etch(-memory)? ([a-z][a-z-]*).*/\2/' <<<"$invocation")"
    grep -Fxq -- "$command" <<<"$known_commands" || fail "guide mentions unknown command: etch $command"
    allowed_options="$(command_options "$command")"
    while IFS= read -r option; do
        [ -n "$option" ] || continue
        grep -Fxq -- "$option" <<<"$allowed_options" || fail "guide uses $option with etch $command but its help does not list it"
    done < <(grep -oE -- '--[a-z][a-z-]+' <<<"$invocation" || true)
done <<<"$documented_invocations"

while IFS= read -r option; do
    [ -n "$option" ] || continue
    grep -Fxq -- "$option" <<<"$known_options" || fail "guide mentions unknown option without a command: $option"
done <<<"$standalone_options"

echo "PASS"
