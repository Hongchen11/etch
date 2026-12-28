import json
import os

from tools.adapter import Adapter, McpSession

VERSION = "1.1.0"
FOLDER = "decisions"


class Tool(Adapter):
    label = "Basic Memory"
    capture = "the agent decides what to save, as markdown notes"
    notes = ["A changed decision replaces the text of its note with bm_edit, so no earlier version is kept."]

    def install(self, sandbox):
        sandbox.install_python_packages(f"basic-memory=={VERSION}")

    def version(self, sandbox):
        return f"{VERSION} from PyPI"

    def excluded_paths(self, sandbox):
        return [os.path.join(sandbox.home, ".basic-memory", "memory.db")]

    def mcp_command(self, sandbox):
        return [os.path.join(sandbox.prefix, "venv", "bin", "basic-memory"), "mcp"]

    def session(self, sandbox, project):
        return BasicMemorySession(self, sandbox, project)


class BasicMemorySession(McpSession):
    def __init__(self, tool, sandbox, project):
        super().__init__(tool, sandbox, project)
        listed = self.mcp.call("bm_project_list", {})
        if project not in listed:
            self.mcp.call("bm_project_create", {"project_name": project, "project_path": self.folder})

    def save(self, title, body, kind="decision", evolving=False):
        arguments = {"title": title.replace("/", " "), "content": body, "directory": FOLDER, "project": self.project, "output_format": "json"}
        try:
            return json.loads(self.mcp.call("bm_write", arguments))["permalink"]
        except RuntimeError as error:
            if "ALREADY_EXISTS" not in str(error):
                raise
        identifier = f"{FOLDER}/{title}"
        self.mcp.call("bm_edit", {"identifier": identifier, "command": "append", "content": f"\n\n{body}", "project": self.project})
        return identifier

    def change(self, identifier, title, old_body, new_body):
        self.mcp.call("bm_edit", {"identifier": identifier, "command": "find_replace", "find_text": old_body, "content": new_body, "project": self.project})

    def search(self, query, limit=5):
        answer = self.mcp.call("bm_search", {"query": query, "project": self.project, "page_size": limit, "output_format": "json"})
        return [f"{result['title']}\n{result.get('content') or result.get('matched_chunk') or ''}" for result in json.loads(answer)["results"][:limit]]

    def history(self, identifier, title, query):
        return self.mcp.call("bm_read", {"identifier": identifier, "project": self.project})
