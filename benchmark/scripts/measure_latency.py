# Usage: measure_latency.py [--busy-disk] [--runs N] <etch binary> [<etch binary> ...]
# Several binaries take turns run by run, so they see the same load and disk.
import argparse
import json
import os
import shutil
import statistics
import subprocess
import sys
import tempfile
import time

from synthetic_memories import fill_store

PROJECT = "/tmp/etch-measured-project"
WARMUP_RUNS = 5
STORE_SIZES = (("40", 40, 1), ("1k", 1000, 1), ("10k", 10_000, 1), ("10k in 50 projects", 10_000, 50))
BUSY_WRITER = """
import os, sys
block = os.urandom(4 * 1024 * 1024)
with open(sys.argv[1], "wb") as file:
    while True:
        for _ in range(16):
            file.write(block)
            file.flush()
            os.fsync(file.fileno())
        file.seek(0)
"""


def payload(**fields):
    return json.dumps({"session_id": "measured-session", "cwd": PROJECT, **fields}).encode()


def hook_cases():
    bash = {"tool_name": "Bash", "tool_input": {"command": "pnpm test"}, "tool_response": {"stdout": "Tests 12 passed", "stderr": ""}}
    return (
        ("hook prompt", "UserPromptSubmit", payload(prompt="add pagination to the product listing")),
        ("hook command", "PostToolUse", payload(**bash)),
        ("hook edit", "PostToolUse", payload(tool_name="Edit", tool_input={"file_path": PROJECT + "/src/app.ts"})),
        ("hook Stop, nothing to store", "Stop", payload(session_id="quiet-session", last_assistant_message="")),
    )


def cases():
    for name, event, body in hook_cases():
        yield name, lambda binary, folder, event=event: [binary, "hook", event, "--database", f"{folder}/40/etch.db"], lambda run, body=body: body, None
    for size in ("40", "10k"):
        yield f"hook Stop, stores a memory, {size}", lambda binary, folder, size=size: [binary, "hook", "Stop", "--database", f"{folder}/{size}/etch.db"], lambda run, size=size: stop_payload(size, run), size
        yield f"save, {size}", lambda binary, folder, size=size: [binary, "save", "--database", f"{folder}/{size}/etch.db", "--project", PROJECT, "--kind", "decision", "--title", f"measured save {time.time_ns()}", "--body", "measured"], lambda run: None, None
    for size, _, _ in STORE_SIZES:
        yield f"session start, {size}", lambda binary, folder, size=size: [binary, "hook", "SessionStart", "--database", f"{folder}/{size}/etch.db"], lambda run: payload(), None
    for size, _, _ in STORE_SIZES:
        for terms in ("coupon", "stripe webhook retries"):
            yield f"search {terms}, {size}", lambda binary, folder, size=size, terms=terms: [binary, "search", "--database", f"{folder}/{size}/etch.db", "--project", PROJECT, *terms.split()], lambda run: None, None


def stop_payload(size, run):
    return payload(session_id=f"stored-{size}-{run}", last_assistant_message="Done.")


def record_preference(command, size, run, environment):
    body = payload(session_id=f"stored-{size}-{run}", prompt=f"never deploy service {run} on fridays")
    subprocess.run([command[0], "hook", "UserPromptSubmit", *command[3:]], input=body, env=environment, stdout=subprocess.DEVNULL, check=True)


def time_run(command, body, environment):
    started = time.perf_counter()
    subprocess.run(command, input=body, env=environment, stdout=subprocess.DEVNULL, check=True)
    return (time.perf_counter() - started) * 1000


def percentiles(milliseconds):
    ordered = sorted(milliseconds)
    return statistics.median(ordered), ordered[max(0, int(len(ordered) * 0.95) - 1)]


def measure(binaries, folders, runs, environment):
    for name, build_command, build_body, stored_size in cases():
        milliseconds = {binary: [] for binary in binaries}
        for run in range(WARMUP_RUNS + runs):
            for binary in binaries:
                command = build_command(binary, folders[binary])
                if stored_size:
                    record_preference(command, stored_size, run, environment)
                elapsed = time_run(command, build_body(run), environment)
                if run >= WARMUP_RUNS:
                    milliseconds[binary].append(elapsed)
        columns = "  ".join("{:8.2f} {:8.2f}".format(*percentiles(milliseconds[binary])) for binary in binaries)
        print(f"{name:42} {columns}", flush=True)


def fill_stores(binary, folder, environment):
    for size, count, project_count in STORE_SIZES:
        fill_store(binary, f"{folder}/{size}/etch.db", PROJECT, count, environment, project_count)
    os.sync()
    time.sleep(3)


def print_store_sizes(binaries, folders):
    for size, _, _ in STORE_SIZES:
        columns = "  ".join(f"{os.path.getsize(f'{folders[binary]}/{size}/etch.db') / 1024:14.0f} KB" for binary in binaries)
        print(f"{'database file, ' + size:42} {columns}")


def parse_arguments():
    parser = argparse.ArgumentParser()
    parser.add_argument("binaries", nargs="+")
    parser.add_argument("--runs", type=int, default=100)
    parser.add_argument("--busy-disk", action="store_true")
    return parser.parse_args()


def main():
    arguments = parse_arguments()
    binaries = [os.path.abspath(binary) for binary in arguments.binaries]
    folder = tempfile.mkdtemp(prefix="etch-latency-")
    environment = dict(os.environ, HOME=folder)
    environment.pop("ETCH_DATABASE", None)
    writer = None
    try:
        # each binary keeps its own stores, so one schema never serves the other
        folders = {binary: f"{folder}/{position}" for position, binary in enumerate(binaries)}
        for binary in binaries:
            fill_stores(binary, folders[binary], environment)
        print_store_sizes(binaries, folders)
        if arguments.busy_disk:
            writer = subprocess.Popen([sys.executable, "-c", BUSY_WRITER, f"{folder}/busy"])
            time.sleep(2)
        print(f"milliseconds, p50 and p95 of {arguments.runs} runs per binary, disk {'busy' if writer else 'idle'}, load {os.getloadavg()[0]:.1f}")
        print(f"{'':42} " + "  ".join(f"{os.path.basename(binary):>17}" for binary in binaries))
        measure(binaries, folders, arguments.runs, environment)
    finally:
        if writer:
            writer.kill()
            writer.wait()
        shutil.rmtree(folder)


if __name__ == "__main__":
    main()
