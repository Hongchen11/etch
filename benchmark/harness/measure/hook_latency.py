from core.claude_hooks import matching_hooks, run_hooks
from core.payloads import command_fields, edit_fields, hook_payload, prompt_fields
from core.timing import spread

WARMUP_RUNS = 10


def steps_of(kind, sandbox, run):
    if kind == "prompt":
        return [("UserPromptSubmit", None, prompt_fields(run))]
    fields = command_fields(run) if kind == "command" else edit_fields(sandbox, run)
    before = {key: value for key, value in fields.items() if key != "tool_response"}
    return [("PreToolUse", fields["tool_name"], before), ("PostToolUse", fields["tool_name"], fields)]


def run_once(tool, sandbox, kind, run):
    blocking, process, hook_count = 0.0, 0.0, 0
    for event, subject, fields in steps_of(kind, sandbox, run):
        hooks = matching_hooks(tool.hooks(sandbox), event, subject)
        if not hooks:
            continue
        outcome = run_hooks(hooks, hook_payload(sandbox, event, **fields), sandbox, tool.hook_variables(sandbox))
        blocking += outcome["blocking_ms"]
        process += outcome["process_ms"]
        hook_count += len(hooks)
    return blocking, process, hook_count


def measure_kind(tool, sandbox, kind, runs):
    samples = [run_once(tool, sandbox, kind, run) for run in range(WARMUP_RUNS + runs)][WARMUP_RUNS:]
    if samples[0][2] == 0:
        return {"hooks": 0, "reason": "the tool registers no hook for this event"}
    return {"hooks": samples[0][2], "agent_waits": spread([sample[0] for sample in samples]), "all_hook_processes": spread([sample[1] for sample in samples])}


def measure_hook_latency(tool, sandbox, runs):
    return {kind: measure_kind(tool, sandbox, kind, runs) for kind in ("prompt", "command", "edit")}
