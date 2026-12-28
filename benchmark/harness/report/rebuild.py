# Usage: uv run --python /usr/bin/python3 --with tiktoken==0.12.0 benchmark/harness/report/rebuild.py <results folder>
import os
import sys

sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), ".."))
sys.dont_write_bytecode = True

from core.progress import read_saved_results
from report.summary import write_summary
from tools.registry import TOOL_MODULES


def main():
    folder = os.path.abspath(sys.argv[1])
    found = read_saved_results(folder)
    results = {name: found[name] for name in TOOL_MODULES if name in found}
    write_summary(folder, results, any(result.get("dry_run") for result in results.values()))


main()
