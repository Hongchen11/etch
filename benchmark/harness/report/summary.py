import os

from core.payloads import read_json
from core.results_file import write_json
from core.tokens import TOKENIZER
from report.metrics import PLAIN_METRICS, QUALITY_METRICS, TIMING_METRICS

SHORT_VERSION_TOOLS = ("etch", "engram", "claude_mem")
REPORT_FOLDER = os.path.dirname(os.path.abspath(__file__))


def bar(result, read, text, reason):
    value = None if reason else read(result)
    label = result["tool"]
    if value is None:
        return {"label": label, "value": None, "text": reason or "Not measured"}
    return {"label": label, "value": value, "text": text.format(value)}


def timing_bar(result, read, text, is_dry_run):
    if is_dry_run:
        return bar(result, read, text, "Waiting for the quiet run")
    if result.get("quiet") is False:
        return bar(result, read, text, "Machine was busy")
    return bar(result, read, text, "No hook" if result.get("latency") and read(result) is None else None)


def is_measured(result):
    return "failed" not in result and "memory_after_idle" in result


def build_metric(definition, bars):
    identifier, title, description = definition[:3]
    return {"id": identifier, "title": title, "description": description, "bars": bars}


def describe_measurement(results, is_dry_run):
    measured = [result for result in results.values() if is_measured(result)]
    machine = measured[0]["machine"]
    note = "Dry run of the harness on a busy machine: timings are not published." if is_dry_run else "Release binary, quiet machine, tools interleaved."
    return {
        "date": measured[0]["date"],
        "machine": f"{machine['processor']}, {machine['threads']} threads, {machine['memory_gigabytes']} GB, {machine['system']}",
        "source": "benchmark/README.md",
        "shortVersions": ", ".join(f"{result['tool']} {result['version'].split(',')[0]}" for result in measured if result["id"] in SHORT_VERSION_TOOLS),
        "note": note,
        "dryRun": is_dry_run,
        "tokenizer": TOKENIZER,
        "versions": [{"tool": result["tool"], "version": result["version"]} for result in measured],
    }


def list_tools(results):
    strengths = read_json(os.path.join(REPORT_FOLDER, "strengths.json"))
    measured = [{"id": result["id"], "label": result["tool"], "measured": is_measured(result), "reason": result.get("failed") or (None if is_measured(result) else "No timings yet"), "beatsEtch": strengths[result["id"]]} for result in results.values()]
    skipped = [{"id": entry["id"], "label": entry["tool"], "measured": False, "reason": entry["reason"], "beatsEtch": []} for entry in read_json(os.path.join(REPORT_FOLDER, "unmeasured.json"))]
    return measured + skipped


def write_summary(folder, results, is_dry_run):
    measured = [result for result in results.values() if is_measured(result)]
    if not measured:
        return
    metrics = [build_metric(definition, [timing_bar(result, definition[3], definition[4], is_dry_run) for result in measured]) for definition in TIMING_METRICS]
    metrics += [build_metric(definition, [bar(result, definition[3], definition[4], None) for result in measured]) for definition in PLAIN_METRICS]
    quality = [build_metric(definition, [bar(result, definition[3], definition[4], None) for result in measured]) for definition in QUALITY_METRICS]
    summary = {
        "measurement": describe_measurement(results, is_dry_run),
        "dataset": {"sessions": 12, "events": 277, "questions": 36, "changedDecisions": 24, "controlPairs": 8, "isolationFacts": 5},
        "tools": list_tools(results),
        "metrics": metrics,
        "recall": quality,
    }
    write_json(os.path.join(folder, "summary.json"), summary)
