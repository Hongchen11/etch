import datetime
import os
import shutil
import time
import traceback

from core.footprint import describe_process, resident_megabytes, size_in_bytes
from core.machine import describe_machine, wait_for_quiet
from core.progress import inputs_fingerprint
from core.results_file import write_json
from core.sandbox import ROOT, Sandbox
from core.tokens import TOKENIZER
from phases.evaluate import evaluate
from phases.latency import measure_interleaved
from phases.recall import seed_memories
from phases.session_start import start_session
from tools.registry import load_tool

IDLE_SECONDS = 300
QUIET_PATIENCE_SECONDS = 1200


def save(folder, name, result):
    write_json(os.path.join(folder, "tools", f"{name}.json"), result)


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


def evaluate_tool(name, options, folder, results):
    tool, sandbox = prepare_tool(name)
    session = tool.session(sandbox, "shoplane")
    if name == "etch" and results.get(name, {}).get("complete") and results[name].get("dry_run") == options.dry_run:
        seed_memories(session)
        return tool, sandbox, session
    head = {"id": name, "tool": tool.label, "version": tool.version(sandbox), "capture_method": tool.capture, "date": datetime.date.today().isoformat(), "inputs": inputs_fingerprint(), "dry_run": options.dry_run, "tokenizer": TOKENIZER, "machine": describe_machine()}
    results[name] = {**head, **evaluate(name, tool, sandbox, session), "notes": tool.notes, "complete": False}
    save(folder, name, results[name])
    return tool, sandbox, session


def record_failure(name, folder, results, error):
    previous = results.get(name, {"id": name, "tool": load_tool(name).label})
    results[name] = {**previous, "failed": str(error)[:300], "complete": False}
    save(folder, name, results[name])


def add_measurements(entries, options, folder, results):
    os.sync()
    time.sleep(15)
    latency, activity, failures = measure_interleaved(entries, options.runs)
    idle_seconds = 15 if options.dry_run else IDLE_SECONDS
    memory_while_used = {name: sample_background(sandbox) for name, (_, sandbox, _) in entries.items()}
    time.sleep(idle_seconds)
    for name, (tool, sandbox, _) in entries.items():
        if name in failures:
            record_failure(name, folder, results, failures[name])
            continue
        measured = {"latency": latency[name], "activity": activity, "quiet": activity["load"]["median"] <= options.max_load + 1}
        if name == "etch" and results[name].get("complete"):
            results[name].setdefault("latency_in_other_groups", []).append(measured)
            save(folder, name, results[name])
            continue
        try:
            disk = measure_disk(tool, sandbox)
        except OSError as error:
            record_failure(name, folder, results, error)
            continue
        memory = {"memory_while_used": memory_while_used[name], "memory_after_idle": {**sample_background(sandbox), "idle_seconds": idle_seconds}}
        results[name].update({**measured, **memory, **disk, "complete": options.dry_run or measured["quiet"]})
        results[name].pop("failed", None)
        save(folder, name, results[name])


def run_group(names, options, folder, results):
    entries = {}
    try:
        for name in names:
            try:
                entries[name] = evaluate_tool(name, options, folder, results)
            except Exception as error:
                traceback.print_exc()
                record_failure(name, folder, results, error)
                Sandbox(name).kill_processes()
        if options.dry_run or wait_for_quiet(options.max_load, QUIET_PATIENCE_SECONDS):
            add_measurements(entries, options, folder, results)
        else:
            print(f"the load average stayed above {options.max_load}, no timings for {', '.join(entries)}")
    finally:
        for name in names:
            Sandbox(name).delete()
        shutil.rmtree(os.path.join(ROOT, "caches"), ignore_errors=True)
