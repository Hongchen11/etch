from core.claude_hooks import injected_context, matching_hooks, run_hooks
from core.payloads import hook_payload
from core.tokens import count_tokens


def start_session(tool, sandbox, session_id):
    hooks = matching_hooks(tool.hooks(sandbox), "SessionStart", "startup")
    body = hook_payload(sandbox, "SessionStart", session_id=session_id, source="startup")
    outcome = run_hooks(hooks, body, sandbox, tool.hook_variables(sandbox))
    return outcome, "\n".join(filter(None, map(injected_context, outcome["outputs"])))


def score_session_start(tool, sandbox):
    if not tool.has_hooks:
        return {"hooks": 0, "injected_tokens": 0}
    outcome, text = start_session(tool, sandbox, "bench-injected")
    return {"hooks": len(outcome["outputs"]), "injected_tokens": count_tokens(text), "injected_characters": len(text)}
