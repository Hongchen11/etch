import os
import re

from tools.adapter import Adapter, McpSession

VERSION = "14.1.0"
RESULT_NUMBER = re.compile(r"^(?=\d+\. )", re.MULTILINE)


class Tool(Adapter):
    label = "mcp-memory-service"
    capture = "the agent decides what to save"
    notes = [
        "Projects are kept apart with tags, which is what its tools offer for that.",
        "It refuses a memory it judges a duplicate of one it holds, which stopped some changed decisions saved as new notes.",
    ]

    def install(self, sandbox):
        sandbox.install_python_packages(f"mcp-memory-service=={VERSION}", "onnxruntime==1.24.4", "tokenizers==0.22.2")

    def version(self, sandbox):
        return f"{VERSION} from PyPI, local ONNX embeddings"

    def mcp_command(self, sandbox):
        return [os.path.join(sandbox.prefix, "venv", "bin", "memory"), "server"]

    # it refuses content it already holds in any project, so the second trial gets its own database
    def session_environment(self, sandbox, project):
        if project != "ledger-saved":
            return {}
        return {"MCP_MEMORY_SQLITE_PATH": os.path.join(sandbox.home, "second-trial.db")}

    def session(self, sandbox, project):
        return MemoryServiceSession(self, sandbox, project)


class MemoryServiceSession(McpSession):
    def save(self, title, body, kind="decision", evolving=False):
        answer = self.mcp.call("memory_store", {"content": f"{title}: {body}", "metadata": {"tags": [self.project]}})
        found = re.search(r"\b[0-9a-f]{64}\b", answer)
        return found.group(0) if found else None

    def change(self, identifier, title, old_body, new_body):
        self.mcp.call("memory_update", {"content_hash": identifier, "versioned": True, "updates": {"content": f"{title}: {new_body}"}})

    def search(self, query, limit=5):
        answer = self.mcp.call("memory_search", {"query": query, "limit": limit, "tags": [self.project]})
        return [part.strip() for part in RESULT_NUMBER.split(answer) if RESULT_NUMBER.match(part)]

    def history(self, identifier, title, query):
        return self.mcp.call("memory_search", {"query": query, "limit": 10, "tags": [self.project], "include_superseded": True})

