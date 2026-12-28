import json
import os

from phases.scoring import content_words
from tools.adapter import Adapter, McpSession

VERSION = "2.2.4"


class Tool(Adapter):
    label = "MCP memory server"
    capture = "the agent decides what to save"
    notes = [
        "It has no notion of projects: one graph file holds everything.",
        "Its search matches the whole query as one substring, so the harness also searches each content word and ranks by matches. Tokens per search count all those calls.",
    ]

    def install(self, sandbox):
        sandbox.run(["npm", "install", "--prefix", sandbox.prefix, f"@modelcontextprotocol/server-memory@{VERSION}"])

    def version(self, sandbox):
        return f"{VERSION} from npm"

    def mcp_command(self, sandbox):
        return ["node", os.path.join(sandbox.prefix, "node_modules", "@modelcontextprotocol", "server-memory", "dist", "index.js")]

    # one file holds everything, so each decision trial gets a file of its own
    def session_environment(self, sandbox, project):
        if not project.startswith(("ledger", "controls")):
            return {}
        return {"MEMORY_FILE_PATH": os.path.join(sandbox.home, f"{project}.jsonl")}

    def session(self, sandbox, project):
        return McpMemorySession(self, sandbox, project)


class McpMemorySession(McpSession):
    def save(self, title, body, kind="decision", evolving=False):
        answer = self.mcp.call("create_entities", {"entities": [{"name": title, "entityType": kind, "observations": [body]}]})
        if "already exists" in answer:
            self.mcp.call("add_observations", {"observations": [{"entityName": title, "contents": [body]}]})
        return title

    def change(self, identifier, title, old_body, new_body):
        self.mcp.call("delete_observations", {"deletions": [{"entityName": title, "observations": [old_body]}]})
        self.mcp.call("add_observations", {"observations": [{"entityName": title, "contents": [new_body]}]})

    def search(self, query, limit=5):
        matches, entities = {}, {}
        for term in [query, *content_words(query)]:
            for entity in json.loads(self.mcp.call("search_nodes", {"query": term}))["entities"]:
                entities[entity["name"]] = entity
                matches[entity["name"]] = matches.get(entity["name"], 0) + 1
        ranked = sorted(matches, key=lambda name: -matches[name])[:limit]
        return [json.dumps(entities[name], ensure_ascii=False) for name in ranked]

