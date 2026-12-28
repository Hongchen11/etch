import json

from core.tokens import count_tokens
from phases.capture import score_capture
from phases.changes import score_changes, score_controls
from phases.isolation import score_isolation
from phases.recall import score_recall, seed_memories
from phases.session_start import score_session_start

MODEL_ONLY_CAPTURE = {"claude_mem": "its observer needs a logged in model"}


def describe_definitions(client):
    if client is None:
        return None
    return {
        "tool_count": len(client.tools),
        "definition_tokens": count_tokens(json.dumps(client.tools, separators=(",", ":"))),
        "instruction_tokens": count_tokens(client.initialized.get("instructions", "")),
    }


def with_session(tool, sandbox, project, action):
    session = tool.session(sandbox, project)
    try:
        return action(session)
    finally:
        session.close()


def evaluate_capture(name, tool, sandbox):
    if not tool.has_hooks:
        return {"recall_at_5": None, "reason": "the tool registers no hooks, so nothing is captured unless the agent saves"}
    if name in MODEL_ONLY_CAPTURE:
        return {"recall_at_5": None, "reason": MODEL_ONLY_CAPTURE[name]}
    return score_capture(tool, sandbox)


def evaluate(name, tool, sandbox, session):
    seed_memories(session)
    result = {"mcp": describe_definitions(session.mcp), "recall": score_recall(session), "session_start": score_session_start(tool, sandbox)}
    for mode in ("documented_update", "saved_again"):
        result[f"changes_{mode}"] = with_session(tool, sandbox, f"ledger-{mode.split('_')[0]}", lambda ledger: score_changes(ledger, mode))
    result["controls"] = with_session(tool, sandbox, "controls", score_controls)
    result["isolation"] = score_isolation(tool, sandbox)
    result["capture"] = evaluate_capture(name, tool, sandbox)
    return result
