# ETCH_BIN points at a release build of the binary
import json
import os
import shutil

from tools.adapter import Adapter

ETCH_KINDS = ("goal", "fix", "preference", "decision")


class Tool(Adapter):
    label = "Etch"
    capture = "hooks record every event, rules keep what matters, no model"

    def binary(self, sandbox):
        return os.path.join(sandbox.prefix, "bin", "etch")

    def install(self, sandbox):
        os.makedirs(os.path.dirname(self.binary(sandbox)), exist_ok=True)
        shutil.copy(os.environ["ETCH_BIN"], self.binary(sandbox))
        sandbox.run([self.binary(sandbox), "init", "--agent", "claude-code"])

    def version(self, sandbox):
        return sandbox.run([self.binary(sandbox), "version"]).strip()

    def excluded_paths(self, sandbox):
        return [os.path.join(sandbox.home, ".etch")]

    def reset(self, sandbox):
        shutil.rmtree(os.path.join(sandbox.home, ".etch"), ignore_errors=True)

    def hooks(self, sandbox):
        with open(os.path.join(sandbox.home, ".claude", "settings.json")) as settings_file:
            return json.load(settings_file)

    def mcp_command(self, sandbox):
        return [self.binary(sandbox), "mcp"]

    def save(self, sandbox, client, memory):
        kind = memory["kind"] if memory["kind"] in ETCH_KINDS else "decision"
        client.call("etch_save", {"title": memory["title"], "body": memory["body"], "kind": kind})

    def search(self, sandbox, client, query):
        return client.call("etch_search", {"query": query, "limit": 5})
