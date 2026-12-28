import json
import os
import re
import time

from tools.adapter import Adapter, McpSession

VERSION = "17.20.9"
INDEX_ROW = re.compile(r"\| #(\d+) \|")
OBSERVATION_HEADER = re.compile(r"^(?=#\d+ \u2014 )", re.MULTILINE)


class Tool(Adapter):
    label = "claude-mem"
    capture = "hooks record every event, a second model (the observer) writes the memories"
    notes = [
        "The observer needs a logged in model, so capture by the observer was not run and no model tokens were measured.",
        "Its prompt, tool and stop hooks post to a local Bun worker. Several are async, so the agent does not wait for them.",
        "Search is its documented two steps: an index, then get_observations for the listed ids.",
        "It documents no update tool, so a changed decision is saved again.",
    ]
    has_hooks = True

    def configure(self, sandbox):
        sandbox.extra_environment = {"CLAUDE_MEM_TELEMETRY": "0"}

    def install(self, sandbox):
        sandbox.run(["npm", "install", "--prefix", sandbox.prefix, f"claude-mem@{VERSION}"])
        installer = os.path.join(sandbox.prefix, "node_modules", "claude-mem", "dist", "npx-cli", "index.js")
        sandbox.run(["node", installer, "install", "--ide", "claude-code", "--provider", "claude", "--no-auto-start"], stdin_text="")

    def plugin(self, sandbox):
        return os.path.join(sandbox.home, ".claude", "plugins", "cache", "thedotmack", "claude-mem", VERSION)

    def version(self, sandbox):
        return f"{VERSION} from npm, telemetry off"

    def excluded_paths(self, sandbox):
        database = os.path.join(sandbox.home, ".claude-mem")
        data = [os.path.join(database, name) for name in ("claude-mem.db", "claude-mem.db-wal", "claude-mem.db-shm", "backups", "logs")]
        return [*data, sandbox.prefix]

    def hooks(self, sandbox):
        with open(os.path.join(self.plugin(sandbox), "hooks", "hooks.json")) as hooks_file:
            return json.load(hooks_file)

    def hook_variables(self, sandbox):
        return {"CLAUDE_PLUGIN_ROOT": self.plugin(sandbox)}

    def mcp_command(self, sandbox):
        return ["node", os.path.join(self.plugin(sandbox), "scripts", "mcp-server.cjs")]

    def session(self, sandbox, project):
        return ClaudeMemSession(self, sandbox, project)


class ClaudeMemSession(McpSession):
    def save(self, title, body, kind="decision", evolving=False):
        self.mcp.call("save_memory", {"title": title, "text": body, "project": self.project})

    def finish_seeding(self):
        for _ in range(120):
            answer = self.mcp.call("search", {"query": "database", "project": self.project})
            if "Installing the search model" not in answer and "used keyword matching" not in answer:
                return
            time.sleep(5)
        self.tool.notes = [*self.tool.notes, "Its search model was not ready after 10 minutes, so search used keyword matching."]

    def search(self, query, limit=5):
        index = self.mcp.call("search", {"query": query, "project": self.project, "limit": limit})
        ids = [int(number) for number in INDEX_ROW.findall(index)][:limit]
        if not ids:
            return []
        details = self.mcp.call("get_observations", {"ids": ids, "project": self.project})
        observations = [part.strip() for part in OBSERVATION_HEADER.split(details) if part.startswith("#")]
        return sorted(observations, key=lambda observation: ids.index(int(observation.split()[0][1:])))
