# Usage: run_etch.py <rules|raw|llm|llmonly> <database> [memories.json]
import glob
import json
import os
import sqlite3
import statistics
import subprocess
import sys
import time

from benchmark_files import DATASET_FOLDER, contains_every_keyword, read_questions, write_result

ETCH_BINARY = os.environ.get("ETCH_BIN", "etch")
PROJECT = "shoplane"


def reset_database(database):
    for suffix in ("", "-wal", "-shm"):
        if os.path.exists(database + suffix):
            os.remove(database + suffix)


def raw_event_text(payload):
    fields = {key: payload.get(key) for key in ("tool_name", "tool_input", "tool_response")}
    return payload.get("prompt") or payload.get("last_assistant_message") or json.dumps(fields)


def replay_sessions(variant, environment):
    hook_milliseconds = []
    for session_path in sorted(glob.glob(os.path.join(DATASET_FOLDER, "sessions", "*.jsonl"))):
        with open(session_path) as session_file:
            for line in session_file:
                event = json.loads(line)
                if variant == "raw":
                    text = raw_event_text(event["payload"])
                    subprocess.run([ETCH_BINARY, "save", PROJECT, "raw", text[:80], text[:3000]], env=environment, check=True)
                    continue
                started = time.perf_counter()
                subprocess.run([ETCH_BINARY, "hook", event["event"]], input=json.dumps(event["payload"]).encode(), env=environment, stdout=subprocess.DEVNULL, check=True)
                hook_milliseconds.append((time.perf_counter() - started) * 1000)
    return hook_milliseconds


def save_extra_memories(memories_path, environment):
    with open(memories_path) as memories_file:
        for memory in json.load(memories_file):
            subprocess.run([ETCH_BINARY, "save", PROJECT, memory["kind"], memory["title"], memory["body"]], env=environment, check=True)


def score_question(question, environment):
    output = subprocess.run([ETCH_BINARY, "search", PROJECT, question["question"]], env=environment, capture_output=True, text=True).stdout
    memories = [part for part in output.split("\n---\n") if part.strip()]
    rank = next((index + 1 for index, memory in enumerate(memories) if contains_every_keyword(memory, question["keywords"])), None)
    stale = any(old.lower() in output.lower() for old in question.get("stale", []))
    return {"id": question["id"], "type": question["type"], "hit": contains_every_keyword(output, question["keywords"]), "rank": rank, "stale_also_returned": stale, "tokens": round(len(output) / 4)}


def share_within_rank(rows, rank_limit):
    return round(sum(1 for row in rows if row["rank"] and row["rank"] <= rank_limit) / len(rows), 3)


def summarize(variant, database, rows, hook_milliseconds):
    hits_by_type = {}
    for row in rows:
        counts = hits_by_type.setdefault(row["type"], [0, 0])
        counts[0] += row["hit"]
        counts[1] += 1
    memory_count = sqlite3.connect(database).execute("select count(*) from memories").fetchone()[0]
    hits = sum(row["hit"] for row in rows)
    sorted_latencies = sorted(hook_milliseconds)
    return {
        "variant": variant,
        "hit_at_1": share_within_rank(rows, 1),
        "hit_at_3": share_within_rank(rows, 3),
        "single_memory_at_5": share_within_rank(rows, 5),
        "recall_at_5": round(hits / len(rows), 3),
        "hits": hits,
        "questions": len(rows),
        "by_type": {kind: f"{counts[0]}/{counts[1]}" for kind, counts in hits_by_type.items()},
        "memories": memory_count,
        "avg_tokens_returned": round(statistics.mean(row["tokens"] for row in rows)),
        "stale_also_returned": sum(1 for row in rows if row["stale_also_returned"] and row["hit"]),
        "hook_median_ms": round(statistics.median(sorted_latencies), 2) if sorted_latencies else None,
        "hook_p95_ms": round(sorted_latencies[int(len(sorted_latencies) * 0.95) - 1], 2) if sorted_latencies else None,
        "rows": rows,
    }


def main():
    variant, database = sys.argv[1], sys.argv[2]
    environment = dict(os.environ, ETCH_DB=database, ETCH_LIMIT="5")
    reset_database(database)
    hook_milliseconds = [] if variant == "llmonly" else replay_sessions(variant, environment)
    if variant in ("llm", "llmonly"):
        save_extra_memories(sys.argv[3], environment)
    rows = [score_question(question, environment) for question in read_questions()]
    result = summarize(variant, database, rows, hook_milliseconds)
    write_result(variant, result)
    print(json.dumps({key: value for key, value in result.items() if key != "rows"}))


main()
