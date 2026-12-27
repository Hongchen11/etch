# Usage: measure_etch.py <etch binary> [runs]
import json
import os
import shutil
import statistics
import subprocess
import sys
import tempfile
import time

from benchmark_files import DATASET_FOLDER, write_result
from mcp_handshake import McpServer
from synthetic_memories import fill_store

ETCH_BINARY = os.path.abspath(sys.argv[1])
RUNS = int(sys.argv[2]) if len(sys.argv) > 2 else 500
PROJECT = "/tmp/etch-measured-project"
# the first runs on a just written store wait for the disk to settle
WARMUP_RUNS = 100


def time_command(command, stdin_bytes, environment, before_run=None):
    milliseconds = []
    for run in range(WARMUP_RUNS + RUNS):
        if before_run:
            before_run()
        started = time.perf_counter()
        subprocess.run(command, input=stdin_bytes, env=environment, stdout=subprocess.DEVNULL, check=True)
        if run >= WARMUP_RUNS:
            milliseconds.append((time.perf_counter() - started) * 1000)
    milliseconds.sort()
    return {"p50_ms": round(statistics.median(milliseconds), 2), "p95_ms": round(milliseconds[int(len(milliseconds) * 0.95) - 1], 2)}


def payload(**fields):
    return json.dumps({"session_id": "measured-session", "cwd": PROJECT, **fields}).encode()


def session_events():
    with open(os.path.join(DATASET_FOLDER, "sessions", "s01.jsonl")) as session_file:
        return [json.loads(line) for line in session_file]


def replay_into_journal(environment, database):
    for event in session_events():
        body = json.dumps({**event["payload"], "session_id": "measured-session", "cwd": PROJECT}).encode()
        subprocess.run([ETCH_BINARY, "hook", event["event"], "--database", database], input=body, env=environment, stdout=subprocess.DEVNULL, check=True)


def hook_payloads():
    bash = {"tool_name": "Bash", "tool_input": {"command": "pnpm test"}, "tool_response": {"stdout": "Tests 12 passed", "stderr": ""}}
    huge = {**bash, "tool_response": {"stdout": "x" * 79 + "\n", "stderr": ""}}
    huge["tool_response"]["stdout"] *= 13_108
    return {
        "UserPromptSubmit": ("UserPromptSubmit", payload(prompt="add pagination to the product listing")),
        "PostToolUse_bash": ("PostToolUse", payload(**bash)),
        "PostToolUse_1mb_output": ("PostToolUse", payload(**huge)),
        "PostToolUse_edit": ("PostToolUse", payload(tool_name="Edit", tool_input={"file_path": PROJECT + "/src/app.ts"})),
    }


def remove_database(database):
    for suffix in ("", "-wal", "-shm"):
        if os.path.exists(database + suffix):
            os.remove(database + suffix)


def measure_hooks(environment, folder):
    results = {}
    for name, (event, body) in hook_payloads().items():
        database = os.path.join(folder, name, "etch.db")
        results[f"hook_{name}"] = time_command([ETCH_BINARY, "hook", event, "--database", database], body, environment)
    database = os.path.join(folder, "session", "etch.db")
    replay_into_journal(environment, database)
    journal = os.path.join(folder, "session", "journal", "measured-session.jsonl")
    saved_journal = journal + ".saved"
    shutil.copy(journal, saved_journal)
    for event in ("Stop", "SessionEnd"):
        body = payload(last_assistant_message="Added the products table and ran the migration against port 5433.")
        results[f"hook_{event}_{len(session_events())}_event_session"] = time_command([ETCH_BINARY, "hook", event, "--database", database], body, environment, lambda: shutil.copy(saved_journal, journal))
    stop = [ETCH_BINARY, "hook", "Stop", "--database", database]
    answer = payload(last_assistant_message="Added the products table and ran the migration against port 5433.")
    results["hook_Stop_storing_new_memories"] = time_command(stop, answer, environment, lambda: remove_database(database))
    return results


def measure_stores(environment, folder):
    thousand = os.path.join(folder, "thousand", "etch.db")
    fill_store(ETCH_BINARY, thousand, PROJECT, 1000, environment)
    ten_thousand = os.path.join(folder, "ten-thousand", "etch.db")
    fill_store(ETCH_BINARY, ten_thousand, PROJECT, 10_000, environment)
    spread = os.path.join(folder, "spread", "etch.db")
    fill_store(ETCH_BINARY, spread, PROJECT, 10_000, environment, project_count=50)
    os.sync()
    time.sleep(3)
    search = [ETCH_BINARY, "search", "--database", ten_thousand, "--project", PROJECT]
    spread_search = [ETCH_BINARY, "search", "--database", spread, "--project", PROJECT]
    return {
        "session_start_1000_memories": time_command([ETCH_BINARY, "hook", "SessionStart", "--database", thousand], payload(), environment),
        "search_10000_memories_three_terms": time_command(search + ["stripe webhook retries"], None, environment),
        "search_10000_memories_one_term": time_command(search + ["coupon"], None, environment),
        "search_10000_memories_50_projects_three_terms": time_command(spread_search + ["stripe webhook retries"], None, environment),
    }


def measure_mcp_memory(environment, folder):
    database = os.path.join(folder, "ten-thousand", "etch.db")
    server = McpServer([ETCH_BINARY, "mcp", "--database", database, "--project", PROJECT], environment)
    server.handshake()
    idle = server.resident_kilobytes()
    server.call_tool("etch_search", {"query": "stripe webhook retries"})
    after_search = server.resident_kilobytes()
    server.close()
    return {"idle_kb": idle, "after_search_of_10000_kb": after_search}


def empty_process_memory():
    output = subprocess.run(["/usr/bin/time", "-f", "%M", "/bin/true"], capture_output=True, text=True)
    return int(output.stderr.strip())


def main():
    folder = tempfile.mkdtemp(prefix="etch-measure-")
    environment = dict(os.environ, HOME=os.path.join(folder, "home"))
    environment.pop("ETCH_DATABASE", None)
    result = {"runs": RUNS, "warmup_runs": WARMUP_RUNS, "empty_process": time_command(["/bin/true"], None, environment)}
    result.update(measure_hooks(environment, folder))
    result.update(measure_stores(environment, folder))
    result["mcp_memory"] = measure_mcp_memory(environment, folder)
    if os.path.exists("/usr/bin/time"):
        result["empty_process_memory_kb"] = empty_process_memory()
    result["binary_bytes"] = os.path.getsize(ETCH_BINARY)
    write_result("binary_speed", result)
    print(json.dumps(result, indent=2))
    shutil.rmtree(folder)


main()
