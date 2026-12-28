# Usage: uv run --python /usr/bin/python3 --with tiktoken==0.12.0 benchmark/harness/report/rebuild.py <results folder>
import glob
import os
import sys

sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), ".."))
sys.dont_write_bytecode = True

from core.payloads import read_json
from report.summary import write_summary
from tools.registry import TOOL_MODULES


def main():
    folder = os.path.abspath(sys.argv[1])
    found = {os.path.basename(path)[:-5]: read_json(path) for path in glob.glob(os.path.join(folder, "tools", "*.json"))}
    results = {name: found[name] for name in TOOL_MODULES if name in found}
    write_summary(folder, results, any(result.get("dry_run") for result in results.values()))


main()
