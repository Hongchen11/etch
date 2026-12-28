# Usage: compare.py <base etch binary> <head etch binary> [report.md]
import json
import os
import statistics
import subprocess
import sys
import tempfile
import time

sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "scripts"))

import run_etch

RUNS = 300
WARMUP_RUNS = 20
# shared runners are noisy, so a change also has to cost a visible amount of time
HIGHEST_GROWTH = 1.2
NOISE_IN_MILLISECONDS = 0.3
PROJECT = "/tmp/etch-compared-project"


def payload(**fields):
    return json.dumps({"session_id": "compared-session", "cwd": PROJECT, **fields}).encode()


def hook_cases():
    bash = {"tool_name": "Bash", "tool_input": {"command": "pnpm test"}, "tool_response": {"stdout": "Tests 12 passed", "stderr": ""}}
    edit = {"tool_name": "Edit", "tool_input": {"file_path": PROJECT + "/src/app.ts"}}
    return {
        "prompt": ("UserPromptSubmit", payload(prompt="add pagination to the product listing")),
        "command": ("PostToolUse", payload(**bash)),
        "edit": ("PostToolUse", payload(**edit)),
        "session start": ("SessionStart", payload(source="startup")),
    }


def time_hook(binary, database, event, body, environment):
    started = time.perf_counter()
    subprocess.run([binary, "hook", event, "--database", database], input=body, env=environment, stdout=subprocess.DEVNULL, check=True)
    return (time.perf_counter() - started) * 1000


def measure_latency(binaries, folder, environment):
    samples = {(side, case): [] for side in binaries for case in hook_cases()}
    for run in range(WARMUP_RUNS + RUNS):
        sides = list(binaries) if run % 2 else list(binaries)[::-1]
        for case, (event, body) in hook_cases().items():
            for side in sides:
                database = os.path.join(folder, side, "latency", "etch.db")
                milliseconds = time_hook(binaries[side], database, event, body, environment)
                if run >= WARMUP_RUNS:
                    samples[(side, case)].append(milliseconds)
    return {key: statistics.median(values) for key, values in samples.items()}


def measure_recall(binary, folder, environment):
    database = os.path.join(folder, "recall", "etch.db")
    os.makedirs(os.path.dirname(database))
    run_etch.ETCH_BINARY = binary
    run_etch.replay_sessions("rules", database, environment)
    rows = [run_etch.score_question(question, database, environment) for question in run_etch.read_questions()]
    return run_etch.share_within_rank(rows, 3)


def build_report(latency, recall):
    lines = ["### Etch benchmark, base against this change", "", "| Measure | base | change |", "|---|---|---|"]
    failures = []
    for case in hook_cases():
        base, head = latency[("base", case)], latency[("head", case)]
        lines.append(f"| {case} hook, p50 | {base:.2f} ms | {head:.2f} ms |")
        if head > base * HIGHEST_GROWTH and head - base > NOISE_IN_MILLISECONDS:
            failures.append(f"the {case} hook grew from {base:.2f} ms to {head:.2f} ms")
    lines.append(f"| right memory in the top 3 | {recall['base']:.1%} | {recall['head']:.1%} |")
    if recall["head"] < recall["base"]:
        failures.append("top 3 recall dropped")
    lines += ["", *[f"**Failed:** {failure}" for failure in failures]]
    return "\n".join(lines) + "\n", failures


def main():
    binaries = {"base": os.path.abspath(sys.argv[1]), "head": os.path.abspath(sys.argv[2])}
    folder = tempfile.mkdtemp(prefix="etch-compare-")
    environment = dict(os.environ, HOME=os.path.join(folder, "home"))
    environment.pop("ETCH_DATABASE", None)
    latency = measure_latency(binaries, folder, environment)
    recall = {side: measure_recall(binary, os.path.join(folder, side), environment) for side, binary in binaries.items()}
    report, failures = build_report(latency, recall)
    print(report)
    if len(sys.argv) > 3:
        with open(sys.argv[3], "w") as report_file:
            report_file.write(report)
    sys.exit(1 if failures else 0)


main()
