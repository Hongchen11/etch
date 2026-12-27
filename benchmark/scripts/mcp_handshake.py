# Usage: mcp_handshake.py <etch binary>
import json
import os
import subprocess
import sys
import tempfile


class McpServer:
    def __init__(self, command, environment):
        self.process = subprocess.Popen(command, env=environment, stdin=subprocess.PIPE, stdout=subprocess.PIPE, text=True)
        self.next_id = 0

    def send(self, message):
        self.process.stdin.write(json.dumps({"jsonrpc": "2.0", **message}) + "\n")
        self.process.stdin.flush()

    def request(self, method, params=None):
        self.next_id += 1
        self.send({"id": self.next_id, "method": method, "params": params or {}})
        reply = json.loads(self.process.stdout.readline())
        assert reply["id"] == self.next_id and "result" in reply, reply
        return reply["result"]

    def handshake(self):
        version = {"protocolVersion": "2025-06-18", "capabilities": {}, "clientInfo": {"name": "handshake", "version": "1"}}
        initialized = self.request("initialize", version)
        self.send({"method": "notifications/initialized"})
        return initialized, self.request("tools/list")["tools"]

    def call_tool(self, name, arguments):
        result = self.request("tools/call", {"name": name, "arguments": arguments})
        assert not result.get("isError"), result
        return result["content"][0]["text"]

    def resident_kilobytes(self):
        with open(f"/proc/{self.process.pid}/status") as status:
            return next(int(line.split()[1]) for line in status if line.startswith("VmRSS:"))

    def close(self):
        self.process.stdin.close()
        assert self.process.wait(timeout=10) == 0


def main():
    folder = tempfile.mkdtemp(prefix="etch-handshake-")
    environment = dict(os.environ, HOME=folder)
    environment.pop("ETCH_DATABASE", None)
    server = McpServer([os.path.abspath(sys.argv[1]), "mcp"], environment)
    initialized, tools = server.handshake()
    print("initialize:", json.dumps(initialized["serverInfo"]), initialized["protocolVersion"])
    print("tools:", ", ".join(tool["name"] for tool in tools), f"({len(json.dumps(tools, separators=(',', ':'))) // 4} tokens)")
    print("save:", server.call_tool("etch_save", {"title": "queue is pg-boss", "body": "we moved the job queue to pg-boss"}))
    print("search:", server.call_tool("etch_search", {"query": "job queue"}).splitlines()[0])
    print("context:", server.call_tool("etch_context", {}).splitlines()[0])
    server.close()
    print("closed with exit code 0")


if __name__ == "__main__":
    main()
