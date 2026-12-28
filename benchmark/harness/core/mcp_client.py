import json
import select
import subprocess
import time

PROTOCOL = {"protocolVersion": "2025-06-18", "capabilities": {}, "clientInfo": {"name": "benchmark", "version": "1"}}


class McpClient:
    def __init__(self, command, sandbox, folder=None, extra_environment=None):
        self.process = subprocess.Popen(command, env={**sandbox.environment(), **(extra_environment or {})}, cwd=folder or sandbox.project, stdin=subprocess.PIPE, stdout=subprocess.PIPE, stderr=subprocess.DEVNULL)
        self.next_id = 0
        self.pending = b""
        self.answers = []
        started = time.perf_counter()
        self.initialized = self.request("initialize", PROTOCOL)
        self.send({"method": "notifications/initialized"})
        self.tools = self.request("tools/list")["tools"]
        self.startup_milliseconds = round((time.perf_counter() - started) * 1000, 1)

    def send(self, message):
        self.process.stdin.write((json.dumps({"jsonrpc": "2.0", **message}) + "\n").encode())
        self.process.stdin.flush()

    def read_line(self, deadline):
        while b"\n" not in self.pending:
            ready, _, _ = select.select([self.process.stdout], [], [], max(0, deadline - time.time()))
            if not ready:
                raise TimeoutError("the MCP server did not answer")
            chunk = self.process.stdout.read1(65536)
            if not chunk:
                raise RuntimeError("the MCP server closed its output")
            self.pending += chunk
        line, self.pending = self.pending.split(b"\n", 1)
        return line

    def request(self, method, parameters=None, timeout_in_seconds=600):
        self.next_id += 1
        self.send({"id": self.next_id, "method": method, "params": parameters or {}})
        deadline = time.time() + timeout_in_seconds
        while True:
            line = self.read_line(deadline).strip()
            if not line.startswith(b"{"):
                continue
            reply = json.loads(line)
            if reply.get("id") == self.next_id and "method" not in reply:
                if "error" in reply:
                    raise RuntimeError(f"{method}: {reply['error']}")
                return reply["result"]

    def call(self, name, arguments):
        answer = self.request("tools/call", {"name": name, "arguments": arguments})
        text = "\n".join(part.get("text", "") for part in answer.get("content", []))
        if answer.get("isError"):
            raise RuntimeError(f"{name}: {text[:500]}")
        self.answers.append(text)
        return text

    def close(self):
        self.process.stdin.close()
        try:
            self.process.wait(timeout=10)
        except subprocess.TimeoutExpired:
            self.process.kill()
