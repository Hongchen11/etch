import json
import os
import subprocess
import time
import urllib.request

from tools.adapter import Adapter, McpSession

VERSION = "0.9.40"
HEALTH = "http://localhost:3111/agentmemory/livez"


class Tool(Adapter):
    label = "agentmemory"
    capture = "hooks record every event into a local server, the agent can also save"
    notes = [
        "Run without a model provider, which is its default without an API key.",
        "Its server has to be running: the hooks and the MCP server talk to it over HTTP.",
    ]
    has_hooks = True

    def package(self, sandbox):
        return os.path.join(sandbox.prefix, "node_modules", "@agentmemory", "agentmemory")

    def install(self, sandbox):
        sandbox.run(["npm", "install", "--prefix", sandbox.prefix, f"@agentmemory/agentmemory@{VERSION}"])

    def start(self, sandbox):
        with open(os.path.join(sandbox.folder, "server.log"), "a") as log:
            subprocess.Popen(["node", os.path.join(self.package(sandbox), "dist", "cli.mjs")], env=sandbox.environment(), cwd=sandbox.project, stdin=subprocess.DEVNULL, stdout=log, stderr=log, start_new_session=True)
        for _ in range(180):
            time.sleep(2)
            try:
                urllib.request.urlopen(HEALTH, timeout=2)
                return
            except OSError:
                continue
        raise RuntimeError("the agentmemory server did not become healthy in 6 minutes")

    def version(self, sandbox):
        return f"{VERSION} from npm"

    def excluded_paths(self, sandbox):
        return [os.path.join(sandbox.home, ".local", "share", "agentmemory", "data"), os.path.join(sandbox.home, ".agentmemory", "data")]

    def hooks(self, sandbox):
        with open(os.path.join(self.package(sandbox), "plugin", "hooks", "hooks.json")) as hooks_file:
            return json.load(hooks_file)

    def hook_variables(self, sandbox):
        return {"CLAUDE_PLUGIN_ROOT": os.path.join(self.package(sandbox), "plugin")}

    def mcp_command(self, sandbox):
        return ["node", os.path.join(self.package(sandbox), "dist", "cli.mjs"), "mcp"]

    def session(self, sandbox, project):
        return AgentMemorySession(self, sandbox, project)


class AgentMemorySession(McpSession):
    def save(self, title, body, kind="decision", evolving=False):
        self.mcp.call("memory_save", {"content": f"{title}: {body}", "project": self.project})

    def search(self, query, limit=5):
        answer = self.mcp.call("memory_recall", {"query": query, "limit": limit, "project": self.project})
        return [json.dumps(result, ensure_ascii=False) for result in json.loads(answer).get("results", [])[:limit]]
