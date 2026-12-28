# Usage: python3 benchmark/harness/run.py <tool>... [--runs 100] [--keep]
import argparse
import datetime
import json
import os
import platform
import sys
import time

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))

from core.footprint import describe_process, resident_megabytes, size_in_bytes
from core.mcp_client import McpClient
from core.payloads import SEED_MEMORIES, read_json
from core.sandbox import Sandbox
from core.timing import count_tokens
from measure.hook_latency import measure_hook_latency
from measure.search import measure_search
from measure.session_start import measure_session_start, start_session
from tools.registry import load_tool

RESULTS_FOLDER = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "results", "tools")
SETTLE_SECONDS = 15
IDLE_SECONDS = 300


def describe_machine():
    with open("/proc/cpuinfo") as cpu_information:
        processor = next(line.split(":", 1)[1].strip() for line in cpu_information if line.startswith("model name"))
    with open("/proc/meminfo") as memory_information:
        gigabytes = round(int(memory_information.readline().split()[1]) / 1024 / 1024)
    release = platform.freedesktop_os_release().get("PRETTY_NAME", platform.system())
    return {"processor": processor, "threads": os.cpu_count(), "memory_gigabytes": gigabytes, "system": release, "kernel": platform.release()}


def measure_server(tool, sandbox):
    command = tool.mcp_command(sandbox)
    if command is None:
        return {"mcp": None, "search": None, "reason": "the tool has no MCP server"}
    before = set(sandbox.process_ids())
    client = McpClient(command, sandbox)
    started_tools = [process_id for process_id in sandbox.process_ids() if process_id not in before]
    idle_megabytes = resident_megabytes(started_tools)
    definitions = json.dumps(client.tools, separators=(",", ":"))
    description = {
        "tool_count": len(client.tools),
        "tool_definition_tokens": count_tokens(definitions),
        "instruction_tokens": count_tokens(client.initialized.get("instructions", "")),
        "startup_ms": client.startup_milliseconds,
        "idle_megabytes": idle_megabytes,
    }
    search = measure_search(tool, sandbox, client)
    description["after_searches_megabytes"] = resident_megabytes([process_id for process_id in sandbox.process_ids() if process_id not in before])
    client.close()
    return {"mcp": description, "search": search}


def sample_background(sandbox):
    background = sandbox.process_ids()
    return {"megabytes": resident_megabytes(background), "processes": [describe_process(process_id) for process_id in background]}


def measure_installed_size(tool, sandbox):
    everything = size_in_bytes([sandbox.prefix, sandbox.home])
    excluded = size_in_bytes(tool.excluded_paths(sandbox))
    parts = [entry.path for folder in (sandbox.prefix, sandbox.home) for entry in os.scandir(folder)]
    breakdown = {os.path.relpath(part, sandbox.folder): size_in_bytes([part]) for part in parts}
    return {"installed_bytes": everything - excluded, "excluded_bytes": excluded, "disk_breakdown": breakdown}


def seed_memories(tool, sandbox):
    command = tool.mcp_command(sandbox)
    client = McpClient(command, sandbox) if command else None
    memories = read_json(SEED_MEMORIES)
    for memory in memories:
        tool.save(sandbox, client, memory)
    tool.finish_seeding(sandbox, client)
    if client:
        client.close()
    return len(memories)


def measure_tool(name, runs):
    tool = load_tool(name)
    sandbox = Sandbox(name)
    sandbox.create()
    tool.configure(sandbox)
    if not os.path.exists(os.path.join(sandbox.folder, "installed")):
        tool.install(sandbox)
        open(os.path.join(sandbox.folder, "installed"), "w").close()
    tool.reset(sandbox)
    result = {"tool": tool.label, "version": tool.version(sandbox), "capture": tool.capture, "date": datetime.date.today().isoformat(), "machine": describe_machine(), "load_average": os.getloadavg()[0]}
    try:
        if tool.hooks(sandbox):
            start_session(tool, sandbox, "bench-session")
            time.sleep(SETTLE_SECONDS)
        tool.prepare(sandbox)
        result["seeded_memories"] = seed_memories(tool, sandbox)
        time.sleep(SETTLE_SECONDS)
        result["session_start"] = measure_session_start(tool, sandbox, 20)
        result.update(measure_server(tool, sandbox))
        result["hooks"] = measure_hook_latency(tool, sandbox, runs) if tool.hooks(sandbox) else None
        time.sleep(SETTLE_SECONDS)
        result["background"] = sample_background(sandbox)
        if result["background"]["processes"]:
            time.sleep(IDLE_SECONDS)
            result["background_after_idle"] = {**sample_background(sandbox), "idle_seconds": IDLE_SECONDS}
    finally:
        sandbox.kill_processes()
    result.update(measure_installed_size(tool, sandbox))
    result["notes"] = tool.notes
    return result


def write_result(name, result):
    os.makedirs(RESULTS_FOLDER, exist_ok=True)
    with open(os.path.join(RESULTS_FOLDER, f"{name}.json"), "w") as result_file:
        json.dump(result, result_file, indent=2, ensure_ascii=False)
        result_file.write("\n")


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("tools", nargs="+")
    parser.add_argument("--runs", type=int, default=100)
    parser.add_argument("--keep", action="store_true")
    options = parser.parse_args()
    for name in options.tools:
        result = measure_tool(name, options.runs)
        write_result(name, result)
        print(json.dumps(result, indent=1))
        if not options.keep:
            Sandbox(name).delete()


if __name__ == "__main__":
    main()
