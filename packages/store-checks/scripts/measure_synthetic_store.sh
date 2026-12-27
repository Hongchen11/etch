#!/usr/bin/env bash
set -euo pipefail

work="$(mktemp -d "${1:-${TMPDIR:-/tmp}}/etch-synthetic.XXXXXX")"
trap 'rm -rf "$work"' EXIT

blood build etch.store_checks.synthetic.main -o "$work/measure" >/dev/null
echo "$work" | "$work/measure"
