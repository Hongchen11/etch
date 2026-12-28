import json
import os
import platform
import re
import urllib.request

from tools.adapter import Adapter, McpSession

VERSION = "3.9.0"
ARCHITECTURE = {"x86_64": "amd64", "aarch64": "arm64"}[platform.machine()]
RELEASE = f"https://github.com/Gentleman-Programming/engram/releases/download/v{VERSION}/engram_{VERSION}_linux_{ARCHITECTURE}.tar.gz"
SOURCE = f"https://github.com/Gentleman-Programming/engram/archive/refs/tags/v{VERSION}.tar.gz"
TYPES = {"decision": "decision", "fix": "bugfix", "preference": "preference", "location": "architecture", "setup": "config"}
RESULT_HEADER = re.compile(r"^(?=\[\d+\] )", re.MULTILINE)


class Tool(Adapter):
    label = "engram"
    capture = "the agent decides what to save, hooks keep prompts and session context"
    notes = ["It registers no hook for ordinary tool calls.", "Its hooks are bash scripts that use curl and jq against a local server.", "A changed decision is saved with the same topic_key, its documented way to update."]
    has_hooks = True

    def install(self, sandbox):
        archive = os.path.join(sandbox.folder, "engram.tar.gz")
        source = os.path.join(sandbox.folder, "source.tar.gz")
        urllib.request.urlretrieve(RELEASE, archive)
        urllib.request.urlretrieve(SOURCE, source)
        os.makedirs(os.path.join(sandbox.prefix, "bin"), exist_ok=True)
        sandbox.run(["tar", "xzf", archive, "-C", os.path.join(sandbox.prefix, "bin"), "engram"])
        sandbox.run(["tar", "xzf", source, "-C", sandbox.prefix, "--strip-components=1", f"engram-{VERSION}/plugin/claude-code"])

    def plugin(self, sandbox):
        return os.path.join(sandbox.prefix, "plugin", "claude-code")

    def version(self, sandbox):
        return f"{VERSION}, release binary"

    def excluded_paths(self, sandbox):
        return [os.path.join(sandbox.home, ".engram")]

    def hooks(self, sandbox):
        with open(os.path.join(self.plugin(sandbox), "hooks", "hooks.json")) as hooks_file:
            return json.load(hooks_file)

    def hook_variables(self, sandbox):
        return {"CLAUDE_PLUGIN_ROOT": self.plugin(sandbox)}

    def mcp_command(self, sandbox):
        return ["engram", "mcp"]

    def session(self, sandbox, project):
        return EngramSession(self, sandbox, project)


class EngramSession(McpSession):
    def __init__(self, tool, sandbox, project):
        super().__init__(tool, sandbox, project)
        self.session_id = f"benchmark-{project}-{os.getpid()}"
        self.mcp.call("mem_session_start", {"id": self.session_id, "directory": self.folder})

    def save(self, title, body, kind="decision", evolving=False):
        arguments = {"title": title, "content": body, "type": TYPES.get(kind, "discovery"), "session_id": self.session_id}
        if evolving:
            arguments["topic_key"] = "decision/" + re.sub(r"[^a-z0-9]+", "-", title.lower())
        found = re.search(r"#(\d+)|\"id\"\s*:\s*(\d+)", self.mcp.call("mem_save", arguments))
        return int(found.group(1) or found.group(2)) if found else None

    def search(self, query, limit=5):
        answer = self.mcp.call("mem_search", {"query": query, "limit": limit, "match_mode": "any"})
        return [part.strip() for part in RESULT_HEADER.split(json.loads(answer).get("result", "")) if part.startswith("[")]

    def history(self, identifier, title, query):
        found = re.search(r"#(\d+)", "\n".join(self.search(query)))
        number = identifier or (int(found.group(1)) if found else 0)
        return self.mcp.call("mem_get_observation", {"id": number, "include_history": True})
