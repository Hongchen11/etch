# Usage: uv run --python /usr/bin/python3 --with tiktoken==0.12.0 benchmark/harness/run.py [--dry-run] [--tools a,b] [--runs 200]
import argparse
import datetime
import os
import shutil
import subprocess
import sys
import time
import traceback

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
sys.dont_write_bytecode = True

from core.footprint import describe_process, resident_megabytes, size_in_bytes
from core.machine import describe_machine, wait_for_quiet
from core.results_file import write_json
from core.sandbox import ROOT, Sandbox
from core.tokens import TOKENIZER
from phases.evaluate import evaluate
from phases.latency import measure_interleaved
from phases.recall import seed_memories
from phases.session_start import start_session
from report.summary import write_summary
from tools.registry import TOOL_MODULES, load_tool

REPOSITORY = os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", ".."))
RESULTS = os.path.join(REPOSITORY, "benchmark", "results")
# tools are interleaved inside a group, and Etch is in every group as the common reference
GROUPS = (("etch", "engram", "claude_mem", "mcp_memory", "notes_grep"), ("etch", "agentmemory", "mem0"), ("etch", "basic_memory", "memory_service"))
IDLE_SECONDS = 300
QUIET_PATIENCE_SECONDS = 1200


def build_etch():
    os.environ["ETCH_COMMIT"] = subprocess.run(["git", "rev-parse", "--short", "HEAD"], cwd=REPOSITORY, capture_output=True, text=True).stdout.strip()
    if "ETCH_BIN" in os.environ:
        return
    binary = os.path.join(REPOSITORY, "build", "etch")
    subprocess.run(["blood", "build", "etch.main", "--release", "-o", binary], cwd=REPOSITORY, check=True)
    os.environ["ETCH_BIN"] = binary


def sample_background(sandbox):
    background = sandbox.process_ids()
    return {"megabytes": resident_megabytes(background), "processes": [describe_process(process_id) for process_id in background]}


def measure_disk(tool, sandbox):
    everything = size_in_bytes([sandbox.prefix, sandbox.home])
    excluded = size_in_bytes(tool.excluded_paths(sandbox))
    parts = [entry.path for folder in (sandbox.prefix, sandbox.home) for entry in os.scandir(folder)]
    return {"installed_bytes": everything - excluded, "disk_breakdown": {os.path.relpath(part, sandbox.folder): size_in_bytes([part]) for part in parts}}


def prepare_tool(name):
    tool, sandbox = load_tool(name), Sandbox(name)
    sandbox.delete()
    sandbox.create()
    tool.configure(sandbox)
    tool.install(sandbox)
    if hasattr(tool, "start"):
        tool.start(sandbox)
    if tool.has_hooks:
        start_session(tool, sandbox, "bench-session")
        time.sleep(10)
    return tool, sandbox


def run_group(names, options, results):
    entries = {}
    for name in names:
        try:
            tool, sandbox = prepare_tool(name)
            session = tool.session(sandbox, "shoplane")
            head = {"id": name, "tool": tool.label, "version": tool.version(sandbox), "capture_method": tool.capture, "date": datetime.date.today().isoformat(), "dry_run": options.dry_run, "tokenizer": TOKENIZER, "machine": describe_machine()}
            if name not in results:
                results[name] = {**head, **evaluate(name, tool, sandbox, session), "notes": tool.notes}
            else:
                seed_memories(session)
            entries[name] = (tool, sandbox, session)
        except Exception as error:
            traceback.print_exc()
            results.setdefault(name, {"id": name, "tool": load_tool(name).label, "dry_run": options.dry_run, "failed": str(error)[:300]})
            Sandbox(name).kill_processes()
    measure_group(entries, options, results)
    for name, (tool, sandbox, session) in entries.items():
        session.close()
        sandbox.delete()
    shutil.rmtree(os.path.join(ROOT, "caches"), ignore_errors=True)


def measure_group(entries, options, results):
    if not options.dry_run and not wait_for_quiet(options.max_load, QUIET_PATIENCE_SECONDS):
        sys.exit(f"refusing to measure: the load average stayed above {options.max_load}")
    os.sync()
    time.sleep(15)
    latency, activity = measure_interleaved(entries, options.runs)
    idle_seconds = 15 if options.dry_run else IDLE_SECONDS
    memory_while_used = {name: sample_background(sandbox) for name, (_, sandbox, _) in entries.items()}
    time.sleep(idle_seconds)
    for name, (tool, sandbox, _) in entries.items():
        measured = {"latency": latency[name], "activity": activity, "quiet": activity["load"]["median"] <= options.max_load + 1}
        if name == "etch" and "latency" in results[name]:
            results[name].setdefault("latency_in_other_groups", []).append(measured)
            continue
        results[name].update(measured)
        results[name]["memory_while_used"] = memory_while_used[name]
        results[name]["memory_after_idle"] = {**sample_background(sandbox), "idle_seconds": idle_seconds}
        results[name].update(measure_disk(tool, sandbox))


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("--dry-run", action="store_true", help="validate the harness, publish no timing")
    parser.add_argument("--tools", help="comma separated, default all")
    parser.add_argument("--runs", type=int, default=200)
    parser.add_argument("--max-load", type=float, default=1.5)
    options = parser.parse_args()
    if not options.dry_run and not wait_for_quiet(options.max_load, 60):
        sys.exit(f"refusing to start: load average {os.getloadavg()[0]:.2f} is above {options.max_load}. Wait, or use --dry-run.")
    build_etch()
    wanted = options.tools.split(",") if options.tools else list(TOOL_MODULES)
    folder = os.path.join(RESULTS, "dry-run") if options.dry_run else RESULTS
    results = {}
    for group in GROUPS:
        names = [name for name in group if name in wanted]
        if names and any(name not in results for name in names):
            run_group(names, options, results)
            for name in names:
                write_json(os.path.join(folder, "tools", f"{name}.json"), results[name])
    write_summary(folder, results, options.dry_run)


if __name__ == "__main__":
    main()
