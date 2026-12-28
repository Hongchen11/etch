import json
import os

DATASET_FOLDER = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "..", "dataset")
SEED_MEMORIES = os.path.join(DATASET_FOLDER, "seed_memories.json")
SESSIONS_FOLDER = os.path.join(DATASET_FOLDER, "sessions")
CHANGES = os.path.join(DATASET_FOLDER, "changes", "decisions.json")
CONTROLS = os.path.join(DATASET_FOLDER, "changes", "controls.json")
ISOLATION = os.path.join(DATASET_FOLDER, "changes", "isolation.json")
QUESTIONS = os.path.join(DATASET_FOLDER, "questions.json")


def read_json(path):
    with open(path) as json_file:
        return json.load(json_file)


def hook_payload(sandbox, event, session_id="bench-session", folder=None, **fields):
    transcript = os.path.join(sandbox.folder, "transcript.jsonl")
    open(transcript, "a").close()
    common = {"session_id": session_id, "transcript_path": transcript, "cwd": folder or sandbox.project, "hook_event_name": event, "permission_mode": "default"}
    return json.dumps({**common, **fields}).encode()


def prompt_fields(run):
    return {"prompt": f"add pagination to the product listing, step {run}"}


def command_fields(run):
    response = {"stdout": f"Test Files 4 passed (4)\nTests 12 passed (12)\nrun {run}", "stderr": "", "interrupted": False, "isImage": False}
    return {"tool_name": "Bash", "tool_input": {"command": "pnpm test", "description": "Run the tests"}, "tool_response": response, "tool_use_id": f"toolu_bash_{run}"}


def edit_fields(sandbox, run):
    path = os.path.join(sandbox.project, "src", "app.ts")
    change = {"file_path": path, "old_string": "const port = 3000", "new_string": f"const port = {3000 + run % 100}"}
    return {"tool_name": "Edit", "tool_input": change, "tool_response": {"filePath": path, "success": True}, "tool_use_id": f"toolu_edit_{run}"}
