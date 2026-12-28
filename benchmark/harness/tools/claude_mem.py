import json
import os
import re
import time

from tools.adapter import Adapter

VERSION = "17.20.9"
PROJECT = "shoplane"
INDEX_ROW = re.compile(r"\| #(\d+) \|")


class Tool(Adapter):
    label = "claude-mem"
    capture = "hooks record every event, a second model (the observer) writes the memories"
    notes = [
        "The observer needs a logged in model, so capture by the observer was not run and no model tokens were measured.",
        "Its prompt, tool and stop hooks post to a local Bun worker. Several are async, so the agent does not wait for them.",
        "Search is its documented two steps: an index, then get_observations for the listed ids.",
    ]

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

    def reset(self, sandbox):
        database = os.path.join(sandbox.home, ".claude-mem")
        sandbox.run(["/bin/sh", "-c", f"rm -rf {database}/claude-mem.db* {database}/chroma"])

    def excluded_paths(self, sandbox):
        database = os.path.join(sandbox.home, ".claude-mem")
        return [os.path.join(database, name) for name in ("claude-mem.db", "claude-mem.db-wal", "claude-mem.db-shm", "backups", "logs")] + [sandbox.prefix]

    def hooks(self, sandbox):
        with open(os.path.join(self.plugin(sandbox), "hooks", "hooks.json")) as hooks_file:
            return json.load(hooks_file)

    def hook_variables(self, sandbox):
        return {"CLAUDE_PLUGIN_ROOT": self.plugin(sandbox)}

    def mcp_command(self, sandbox):
        return ["node", os.path.join(self.plugin(sandbox), "scripts", "mcp-server.cjs")]

    def save(self, sandbox, client, memory):
        client.call("save_memory", {"title": memory["title"], "text": memory["body"], "project": PROJECT})

    def finish_seeding(self, sandbox, client):
        for _ in range(120):
            answer = client.call("search", {"query": "database", "project": PROJECT})
            if "Installing the search model" not in answer and "used keyword matching" not in answer:
                return
            time.sleep(5)
        self.notes = [*self.notes, "Its search model was not ready after 10 minutes, so search used keyword matching."]

    def search(self, sandbox, client, query):
        index = client.call("search", {"query": query, "project": PROJECT, "limit": 5})
        ids = [int(number) for number in INDEX_ROW.findall(index)][:5]
        if not ids:
            return index
        return index + client.call("get_observations", {"ids": ids, "project": PROJECT})
