import glob
import json
import os
import time

from core.claude_hooks import matching_hooks, run_hooks
from core.payloads import SESSIONS_FOLDER, hook_payload
from phases.recall import score_recall

RECORDED_FOLDER = "/home/dev/code/shoplane"
REPLAY_PROJECT = "shoplane-replay"


def replay_sessions(tool, sandbox):
    folder = sandbox.create_project(REPLAY_PROJECT)
    events = 0
    for path in sorted(glob.glob(os.path.join(SESSIONS_FOLDER, "*.jsonl"))):
        with open(path) as session_file:
            for line in session_file:
                event = json.loads(line.replace(RECORDED_FOLDER, folder))
                replay_event(tool, sandbox, folder, event, os.path.basename(path)[:-6])
                events += 1
    return events


def replay_event(tool, sandbox, folder, event, session_id):
    fields = {key: value for key, value in event["payload"].items() if key not in ("session_id", "cwd", "hook_event_name", "transcript_path")}
    subject = fields.get("tool_name") or ("startup" if event["event"] == "SessionStart" else None)
    hooks = matching_hooks(tool.hooks(sandbox), event["event"], subject)
    if hooks:
        body = hook_payload(sandbox, event["event"], session_id=f"replay-{session_id}", folder=folder, **fields)
        run_hooks(hooks, body, sandbox, tool.hook_variables(sandbox), folder=folder)


def score_capture(tool, sandbox):
    events = replay_sessions(tool, sandbox)
    time.sleep(20)
    session = tool.session(sandbox, REPLAY_PROJECT)
    recall = score_recall(session)
    session.close()
    return {"events": events, **recall}
