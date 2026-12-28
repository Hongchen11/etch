import json
import os
import subprocess

from tools.adapter import Adapter, Session

VERSION = "2.2.1"


class Tool(Adapter):
    label = "mem0 (open source)"
    capture = "the application calls add, and by default a model extracts the facts"
    notes = [
        "Run with infer=False and a local embedder, because its default extraction needs a model.",
        "It is a library without a local MCP server, so it has no tool definitions and its memory is that of the Python process using it.",
    ]

    def install(self, sandbox):
        sandbox.install_python_packages(f"mem0ai=={VERSION}", "fastembed==0.9.1")

    def version(self, sandbox):
        return f"{VERSION} from PyPI"

    def excluded_paths(self, sandbox):
        return [os.path.join(sandbox.home, "mem0-data")]

    def session(self, sandbox, project):
        return Mem0Session(self, sandbox, project)


class Mem0Session(Session):
    bridge = None

    def __init__(self, tool, sandbox, project):
        super().__init__(tool, sandbox, project)
        if Mem0Session.bridge is None or Mem0Session.bridge.poll() is not None:
            python = os.path.join(sandbox.prefix, "venv", "bin", "python")
            script = os.path.join(os.path.dirname(os.path.abspath(__file__)), "mem0_bridge.py")
            environment = {**sandbox.environment(), "MEM0_TELEMETRY": "False", "OPENAI_API_KEY": "unused-infer-is-off"}
            Mem0Session.bridge = subprocess.Popen([python, "-B", script], env=environment, cwd=sandbox.project, stdin=subprocess.PIPE, stdout=subprocess.PIPE, stderr=subprocess.DEVNULL, text=True)

    def request(self, **message):
        Mem0Session.bridge.stdin.write(json.dumps({"project": self.project, **message}) + "\n")
        Mem0Session.bridge.stdin.flush()
        return json.loads(Mem0Session.bridge.stdout.readline())

    def save(self, title, body, kind="decision", evolving=False):
        return self.request(operation="add", text=f"{title}: {body}")

    def change(self, identifier, title, old_body, new_body):
        self.request(operation="update", identifier=identifier, text=f"{title}: {new_body}")

    def search(self, query, limit=5):
        return self.request(operation="search", text=query, limit=limit)

    def history(self, identifier, title, query):
        return json.dumps(self.request(operation="history", identifier=identifier))
