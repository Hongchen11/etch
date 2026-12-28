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
documented_commands="$(grep -hoE '(^|[^[:alnum:]_])etch [a-z][a-z-]*' "${guide_files[@]}" | sed -E 's/.*etch //' | sort -u)"
documented_options="$(grep -hoE -- '--[a-z][a-z-]+' "${guide_files[@]}" | sort -u)"

help_text="$("$etch" --help)"
known_commands="$(printf '%s\n' "$help_text" | sed -nE 's/^  ([a-z][a-z-]*) .*/\1/p')"
all_help="$help_text"

while IFS= read -r command; do
    [ -n "$command" ] || continue
    command_help="$("$etch" "$command" --help)" || fail "etch $command --help failed"
    all_help+=$'\n'"$command_help"
done <<<"$known_commands"

known_options="$(printf '%s\n' "$all_help" | grep -oE -- '--[a-z][a-z-]+' | sort -u)"

while IFS= read -r command; do
    [ -n "$command" ] || continue
    printf '%s\n' "$known_commands" | grep -Fxq -- "$command" || fail "guide mentions unknown command: etch $command"
done <<<"$documented_commands"

while IFS= read -r option; do
    [ -n "$option" ] || continue
    printf '%s\n' "$known_options" | grep -Fxq -- "$option" || fail "guide mentions unknown option: $option"
done <<<"$documented_options"

echo "PASS"
