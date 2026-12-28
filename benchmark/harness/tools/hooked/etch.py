# ETCH_BIN points at a release build of the binary, ETCH_MODEL at its meaning model
import json
import os
import re
import shutil

from tools.adapter import Adapter, McpSession

ETCH_KINDS = ("goal", "fix", "preference", "decision")
MEMORY_HEADER = re.compile(r"^(?=#\d+ (?:goal|fix|preference|decision) )", re.MULTILINE)


class Tool(Adapter):
    label = "Etch"
    capture = "hooks record every event, rules keep what matters, no model"
    has_hooks = True
    has_meaning_model = True

    def binary(self, sandbox):
        return os.path.join(sandbox.prefix, "bin", "etch")

    def install(self, sandbox):
        os.makedirs(os.path.dirname(self.binary(sandbox)), exist_ok=True)
        shutil.copy(os.environ["ETCH_BIN"], self.binary(sandbox))
        if self.has_meaning_model:
            install_meaning_model(sandbox)
        sandbox.run([self.binary(sandbox), "init", "--agent", "claude-code"])

    def version(self, sandbox):
        return f"{sandbox.run([self.binary(sandbox), 'version']).strip()}, commit {os.environ.get('ETCH_COMMIT', 'unknown')}"

    def excluded_paths(self, sandbox):
        state = os.path.join(sandbox.home, ".etch")
        return [os.path.join(state, name) for name in os.listdir(state) if name != "model"]

    def hooks(self, sandbox):
        with open(os.path.join(sandbox.home, ".claude", "settings.json")) as settings_file:
            return json.load(settings_file)

    def mcp_command(self, sandbox):
        return [self.binary(sandbox), "mcp"]

    def session(self, sandbox, project):
        return EtchSession(self, sandbox, project)


def install_meaning_model(sandbox):
    folder = os.path.join(sandbox.home, ".etch", "model")
    os.makedirs(folder, exist_ok=True)
    shutil.copy(os.environ["ETCH_MODEL"], os.path.join(folder, "meaning.bin"))


class EtchSession(McpSession):
    def save(self, title, body, kind="decision", topic=None, replaces=None):
        arguments = {"title": title, "body": body, "kind": kind if kind in ETCH_KINDS else "decision"}
        if replaces is not None:
            arguments["replaces"] = replaces
        answer = self.mcp.call("etch_save", arguments)
        found = re.search(r"saved #(\d+)", answer)
        if not found or answer.startswith("not saved"):
            raise RuntimeError(f"etch_save answered: {answer}")
        return int(found.group(1))

    def change(self, identifier, pair):
        self.save(pair["new_title"], pair["new_body"], replaces=identifier)

    def search(self, query, limit=5):
        answer = self.mcp.call("etch_search", {"query": query, "limit": limit})
        return [part.strip() for part in MEMORY_HEADER.split(answer) if part.startswith("#")]

    def history(self, identifier, pair):
        return self.sandbox.run([self.tool.binary(self.sandbox), "show", str(identifier)], folder=self.folder, check=False)
