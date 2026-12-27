#!/usr/bin/env bash
set -euo pipefail

writers=24

work="$(mktemp -d)"
trap 'rm -rf "$work"' EXIT
touch "$work/failures"

blood build etch.store_checks.concurrency.main -o "$work/check" >/dev/null

run_writers() {
  for writer in $(seq 0 $((writers - 1))); do
    { echo "$1 $2 $writer" | "$work/check" || echo "$1 $writer" >>"$work/failures"; } &
  done
  wait
}

run_writers append-many "$work/journal"
run_writers store-drafts "$work/etch.db"

read -r intact lines expected_events <<<"$(echo "verify-journals $work/journal" | "$work/check")"
read -r memories expected_memories <<<"$(echo "count-memories $work/etch.db" | "$work/check")"
failed="$(wc -l <"$work/failures")"

echo "journal: $intact intact events in $lines lines of $expected_events, store: $memories memories of $expected_memories, $failed failed writers"

[ "$intact" -eq "$expected_events" ] && [ "$lines" -eq "$expected_events" ] && [ "$memories" -eq "$expected_memories" ] && [ "$failed" -eq 0 ]
