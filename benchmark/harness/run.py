# Usage: uv run --python /usr/bin/python3 --with tiktoken==0.12.0 benchmark/harness/run.py
#        [--dry-run] [--tools a,b] [--runs 200] [--fresh]
import argparse
import os
import subprocess
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
sys.dont_write_bytecode = True

from core.machine import wait_for_quiet
from core.progress import is_finished, read_saved_results
from phases.group import run_group
from report.summary import write_summary
from tools.registry import TOOL_MODULES

REPOSITORY = os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", ".."))
RESULTS = os.path.join(REPOSITORY, "benchmark", "results")
# tools are interleaved inside a group, and Etch is in every group as the common reference
GROUPS = (("etch", "etch_words", "engram", "claude_mem", "mcp_memory", "notes_grep"), ("etch", "agentmemory", "mem0"), ("etch", "basic_memory", "memory_service"), ("etch", "specmem"))


def build_etch():
    os.environ["ETCH_COMMIT"] = subprocess.run(["git", "rev-parse", "--short", "HEAD"], cwd=REPOSITORY, capture_output=True, text=True).stdout.strip()
    if "ETCH_BIN" in os.environ:
        return
    binary = os.path.join(REPOSITORY, "build", "etch")
    subprocess.run(["blood", "build", "etch.main", "--release", "--opt=s", "-o", binary], cwd=REPOSITORY, check=True)
    os.environ["ETCH_BIN"] = binary


def build_meaning_model():
    if "ETCH_MODEL" in os.environ:
        return
    model = os.path.join(REPOSITORY, "build", "etch-meaning.bin")
    subprocess.run(["uv", "run", "tools/meaning/build_model.py", "--output", model], cwd=REPOSITORY, check=True)
    os.environ["ETCH_MODEL"] = model


def read_options():
    parser = argparse.ArgumentParser()
    parser.add_argument("--dry-run", action="store_true", help="validate the harness, publish no timing")
    parser.add_argument("--tools", help="comma separated, default all")
    parser.add_argument("--runs", type=int, default=200)
    parser.add_argument("--max-load", type=float, default=1.5)
    parser.add_argument("--fresh", action="store_true", help="measure again the tools that already finished")
    return parser.parse_args()


def main():
    options = read_options()
    if not options.dry_run and not wait_for_quiet(options.max_load, 60):
        sys.exit(f"refusing to start: load average {os.getloadavg()[0]:.2f} is above {options.max_load}. Wait, or use --dry-run.")
    build_etch()
    build_meaning_model()
    wanted = options.tools.split(",") if options.tools else list(TOOL_MODULES)
    folder = os.path.join(RESULTS, "dry-run") if options.dry_run else RESULTS
    results = read_saved_results(folder)
    finished = set() if options.fresh else {name for name, result in results.items() if is_finished(result, options.dry_run, os.environ["ETCH_COMMIT"])}
    # an unfinished result is measured from the start, Etch included when it is only the reference
    for name in set(results) - finished:
        if name in wanted or name == "etch":
            del results[name]
    for group in GROUPS:
        pending = [name for name in group if name in wanted and name not in finished]
        if not pending:
            continue
        reference = ["etch"] if "etch" not in pending else []
        run_group(reference + pending, options, folder, results)
        finished |= {name for name in pending if results[name].get("complete")}
        write_summary(folder, {name: results[name] for name in TOOL_MODULES if name in results}, options.dry_run)
    missing = sorted(set(wanted) - finished)
    if missing:
        sys.exit(f"not finished: {', '.join(missing)}. Run the same command again to measure only those.")


if __name__ == "__main__":
    main()
