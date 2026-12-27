#!/usr/bin/env bash
set -euo pipefail

writers=8
events_per_writer=200
busy_timeout_in_microseconds=2000000
agents=(claude-code codex cursor gemini opencode claude-code codex cursor)

work="$(mktemp -d)"
trap 'rm -rf "$work"' EXIT

blood build etch.store_checks.concurrency.main -o "$work/write" >/dev/null

write_events() {
  for _ in $(seq "$events_per_writer"); do
    echo "$work/etch.db session-$1 ${agents[$1]}" | "$work/write" >>"$work/latency-$1" || echo lost >>"$work/failures"
  done
}

for writer in $(seq 0 $((writers - 1))); do
  write_events "$writer" &
done
wait

expected=$((writers * events_per_writer))
stored="$(echo "$work/etch.db" | "$work/write")"
slowest="$(cat "$work"/latency-* | sort -n | tail -1)"
median="$(cat "$work"/latency-* | sort -n | awk '{ all[NR] = $1 } END { print all[int(NR / 2)] }')"
touch "$work/failures"
failures="$(wc -l <"$work/failures")"

echo "stored $stored of $expected events, $failures failed writes, median ${median} us, slowest ${slowest} us"

[ "$stored" -eq "$expected" ] && [ "$failures" -eq 0 ] && [ "$slowest" -lt "$busy_timeout_in_microseconds" ]
