import json
import os

from core.mcp_client import McpClient
from tools.adapter import Adapter, Session

VERSION = "1.0.0"
AGENT = "benchmark"


class Tool(Adapter):
    label = "SpecMem"
    capture = "the agent saves through the CLI, a SessionStart hook shows its status"
    notes = [
        "Its only hook is a SessionStart status line, so the hook latency rows are not measured.",
        "Each project is a Git repository, which is how SpecMem keeps projects apart.",
        "A changed decision is saved with --supersedes, its documented way to replace a record.",
    ]
    has_hooks = True

    def install(self, sandbox):
        sandbox.install_python_packages(f"specmem=={VERSION}")

    def version(self, sandbox):
        return f"{VERSION} from PyPI"

    def binary(self, sandbox):
        return os.path.join(sandbox.prefix, "venv", "bin", "specmem")

    def excluded_paths(self, sandbox):
        return [os.path.join(sandbox.home, ".local", "share", "specmem")]

    def hooks(self, sandbox):
        command = f"{self.binary(sandbox)} --repo {sandbox.project} --agent {AGENT} status"
        return {"hooks": {"SessionStart": [{"hooks": [{"type": "command", "command": command}]}]}}

    def session(self, sandbox, project):
        return SpecMemSession(self, sandbox, project)


class SpecMemSession(Session):
    def __init__(self, tool, sandbox, project):
        super().__init__(tool, sandbox, project)
        server = [os.path.join(sandbox.prefix, "venv", "bin", "specmem-mcp"), "--repo", self.folder, "--agent", AGENT]
        self.mcp = McpClient(server, sandbox, self.folder)

    def save(self, title, body, kind="decision", topic=None, supersedes=None):
        command = [self.tool.binary(self.sandbox), "--repo", self.folder, "--agent", AGENT, "remember", f"{title}: {body}"]
        if supersedes:
            command += ["--supersedes", supersedes]
        return json.loads(self.sandbox.run(command, folder=self.folder))["id"]

    def change(self, identifier, pair):
        self.save(pair["new_title"], pair["new_body"], supersedes=identifier)

    def search(self, query, limit=5):
        answer = self.mcp.call("recall", {"query": query})
        return [json.dumps(item, ensure_ascii=False) for item in json.loads(answer).get("items", [])[:limit]]

    def close(self):
        self.mcp.close()
