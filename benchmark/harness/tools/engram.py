import json
import os
import platform
import urllib.request

from tools.adapter import Adapter

VERSION = "3.9.0"
ARCHITECTURE = {"x86_64": "amd64", "aarch64": "arm64"}[platform.machine()]
RELEASE = f"https://github.com/Gentleman-Programming/engram/releases/download/v{VERSION}/engram_{VERSION}_linux_{ARCHITECTURE}.tar.gz"
SOURCE = f"https://github.com/Gentleman-Programming/engram/archive/refs/tags/v{VERSION}.tar.gz"
TYPES = {"decision": "decision", "fix": "bugfix", "preference": "preference", "location": "architecture", "setup": "config"}
PROJECT = "shoplane"


class Tool(Adapter):
    label = "engram"
    capture = "the agent decides what to save, hooks keep prompts and session context"
    notes = ["It registers no hook for ordinary tool calls.", "Its hooks are bash scripts that use curl and jq against a local server."]

    def configure(self, sandbox):
        sandbox.extra_environment = {"ENGRAM_PROJECT": PROJECT}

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
        return [os.path.join(sandbox.home, ".engram"), os.path.join(sandbox.folder, "source.tar.gz")]

    def reset(self, sandbox):
        sandbox.run(["rm", "-rf", os.path.join(sandbox.home, ".engram")])

    def hooks(self, sandbox):
        with open(os.path.join(self.plugin(sandbox), "hooks", "hooks.json")) as hooks_file:
            return json.load(hooks_file)

    def hook_variables(self, sandbox):
        return {"CLAUDE_PLUGIN_ROOT": self.plugin(sandbox)}

    def mcp_command(self, sandbox):
        return ["engram", "mcp"]

    def save(self, sandbox, client, memory):
        kind = TYPES.get(memory["kind"], "discovery")
        client.call("mem_save", {"title": memory["title"], "content": memory["body"], "type": kind, "project": PROJECT})

    def search(self, sandbox, client, query):
        return client.call("mem_search", {"query": query, "limit": 5, "project": PROJECT, "match_mode": "any"})
