from core.claude_hooks import injected_context, matching_hooks, run_hooks
from core.payloads import hook_payload
from core.timing import count_tokens, spread


def start_session(tool, sandbox, session_id):
    hooks = matching_hooks(tool.hooks(sandbox), "SessionStart", "startup")
    body = hook_payload(sandbox, "SessionStart", session_id=session_id, source="startup")
    outcome = run_hooks(hooks, body, sandbox, tool.hook_variables(sandbox))
    return outcome, "\n".join(filter(None, map(injected_context, outcome["outputs"])))


def measure_session_start(tool, sandbox, runs):
    if not tool.hooks(sandbox):
        return {"hooks": 0, "injected_tokens": 0, "reason": "the tool registers no hooks"}
    outcomes = [start_session(tool, sandbox, f"bench-start-{run}") for run in range(runs)]
    text = outcomes[-1][1]
    return {
        "hooks": len(outcomes[-1][0]["outputs"]),
        "agent_waits": spread([outcome["blocking_ms"] for outcome, _ in outcomes]),
        "injected_tokens": count_tokens(text),
        "injected_preview": text[:600],
    }
