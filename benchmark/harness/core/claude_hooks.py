import json
import os
import re
import select
import subprocess
import tempfile
import time


def matching_hooks(configuration, event, subject):
    hooks = []
    for group in configuration.get("hooks", {}).get(event, []):
        matcher = group.get("matcher")
        if subject is None or matcher in (None, "", "*") or re.search(matcher, subject):
            hooks.extend(hook for hook in group["hooks"] if hook.get("type") == "command")
    return hooks


def command_line(hook, variables):
    def substitute(text):
        for name, value in variables.items():
            text = text.replace("${" + name + "}", value)
        return text

    if "args" in hook:
        return [substitute(hook["command"]), *map(substitute, hook["args"])]
    return ["/bin/sh", "-c", substitute(hook["command"])]


def start_hook(hook, body, sandbox, variables, folder):
    environment = {**sandbox.environment(), **variables}
    captured = tempfile.TemporaryFile()
    process = subprocess.Popen(command_line(hook, variables), env=environment, cwd=folder or sandbox.project, stdin=subprocess.PIPE, stdout=captured, stderr=subprocess.DEVNULL, start_new_session=True)
    process.stdin.write(body)
    process.stdin.close()
    return process, captured


def run_hooks(hooks, body, sandbox, variables, folder=None, timeout_in_seconds=120):
    started = time.perf_counter()
    running = [start_hook(hook, body, sandbox, variables, folder) for hook in hooks]
    blocking_milliseconds = 0.0
    for index in sorted(range(len(hooks)), key=lambda position: bool(hooks[position].get("async"))):
        wait_for_exit(running[index][0], timeout_in_seconds)
        if not hooks[index].get("async"):
            blocking_milliseconds = (time.perf_counter() - started) * 1000
    process_milliseconds = (time.perf_counter() - started) * 1000
    return {"blocking_ms": blocking_milliseconds, "process_ms": process_milliseconds, "outputs": [read_captured(captured) for _, captured in running]}


# Popen.wait with a timeout polls with growing sleeps, which would distort the timings
def wait_for_exit(process, timeout_in_seconds):
    descriptor = os.pidfd_open(process.pid)
    ready, _, _ = select.select([descriptor], [], [], timeout_in_seconds)
    os.close(descriptor)
    if not ready:
        process.kill()
        raise TimeoutError(f"a hook ran for more than {timeout_in_seconds} seconds")
    process.wait()


def read_captured(captured):
    captured.seek(0)
    text = captured.read().decode(errors="replace")
    captured.close()
    return text


def injected_context(output):
    text = output.strip()
    if not text.startswith("{"):
        return text
    try:
        reply = json.loads(text)
    except ValueError:
        return text
    return reply.get("hookSpecificOutput", {}).get("additionalContext", "")
