import json
import random
import time

from core.claude_hooks import matching_hooks, run_hooks
from core.machine import ActivityRecorder
from core.payloads import QUESTIONS, command_fields, edit_fields, hook_payload, prompt_fields, read_json
from core.timing import spread
from phases.session_start import start_session

WARMUP_ROUNDS = 10
EVENT_KINDS = ("prompt", "command", "edit")


def steps_of(kind, sandbox, round_number):
    if kind == "prompt":
        return [("UserPromptSubmit", None, prompt_fields(round_number))]
    fields = command_fields(round_number) if kind == "command" else edit_fields(sandbox, round_number)
    before = {key: value for key, value in fields.items() if key != "tool_response"}
    return [("PreToolUse", fields["tool_name"], before), ("PostToolUse", fields["tool_name"], fields)]


def time_event(tool, sandbox, kind, round_number):
    blocking, process, hook_count = 0.0, 0.0, 0
    for event, subject, fields in steps_of(kind, sandbox, round_number):
        hooks = matching_hooks(tool.hooks(sandbox), event, subject)
        if hooks:
            outcome = run_hooks(hooks, hook_payload(sandbox, event, **fields), sandbox, tool.hook_variables(sandbox))
            blocking += outcome["blocking_ms"]
            process += outcome["process_ms"]
            hook_count += len(hooks)
    return (blocking, process) if hook_count else None


def sample_tool(entry, round_number, samples):
    tool, sandbox, session = entry
    if tool.has_hooks:
        for kind in EVENT_KINDS:
            timed = time_event(tool, sandbox, kind, round_number)
            if timed:
                samples.setdefault(kind, []).append(timed)
        outcome, _ = start_session(tool, sandbox, f"bench-start-{round_number}")
        samples.setdefault("session_start", []).append((outcome["blocking_ms"], outcome["process_ms"]))
    questions = read_json(QUESTIONS)
    started = time.perf_counter()
    session.search(questions[round_number % len(questions)]["question"], 5)
    elapsed = (time.perf_counter() - started) * 1000
    samples.setdefault("search", []).append((elapsed, elapsed))


def describe(samples):
    return {kind: {"agent_waits": spread([sample[0] for sample in rows]), "all_processes": spread([sample[1] for sample in rows])} for kind, rows in samples.items()}


def measure_interleaved(entries, rounds):
    samples = {name: {} for name in entries}
    recorder, chooser, failures = ActivityRecorder(), random.Random(7), {}
    for round_number in range(WARMUP_ROUNDS + rounds):
        order = chooser.sample(sorted(entries), len(entries))
        collected = samples if round_number >= WARMUP_ROUNDS else {name: {} for name in entries}
        for name in order:
            if name not in failures:
                try:
                    sample_tool(entries[name], round_number, collected[name])
                except Exception as error:
                    failures[name] = str(error)[:300]
        if round_number % 5 == 0:
            recorder.sample()
    return {name: describe(samples[name]) for name in entries if name not in failures}, recorder.summarize(), failures
