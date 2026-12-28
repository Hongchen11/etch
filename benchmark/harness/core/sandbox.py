import os
import shutil
import signal
import subprocess
import time

ROOT = os.path.abspath(os.environ.get("ETCH_BENCH_ROOT", os.path.expanduser("~/.cache/etch-bench")))
MARK = "ETCH_BENCH_SANDBOX"


class Sandbox:
    def __init__(self, name):
        self.name = name
        self.folder = os.path.join(ROOT, "tools", name)
        self.home = os.path.join(self.folder, "home")
        self.prefix = os.path.join(self.folder, "prefix")
        self.project = os.path.join(self.folder, "shoplane")
        self.extra_environment = {}

    def create(self):
        for folder in (self.home, self.prefix, self.project, os.path.join(ROOT, "shims")):
            os.makedirs(folder, exist_ok=True)
        for runtime in ("node", "npm", "npx", "bun", "uv", "uvx"):
            link_runtime(runtime)
        if not os.path.exists(os.path.join(self.project, ".git")):
            subprocess.run(["git", "init", "-q", self.project], check=True)

    def environment(self):
        search_path = [os.path.join(self.home, ".local", "bin"), os.path.join(self.prefix, "bin"), os.path.join(ROOT, "shims"), "/usr/bin", "/bin"]
        return {
            "HOME": self.home,
            "PATH": ":".join(search_path),
            "LANG": "C.UTF-8",
            "npm_config_cache": os.path.join(ROOT, "caches", "npm"),
            "BUN_INSTALL_CACHE_DIR": os.path.join(ROOT, "caches", "bun"),
            "UV_CACHE_DIR": os.path.join(self.home, ".uv-cache"),
            "DO_NOT_TRACK": "1",
            MARK: self.name,
            **self.extra_environment,
        }

    def run(self, command, stdin_text=None, timeout_in_seconds=900, check=True):
        completed = subprocess.run(command, input=stdin_text, env=self.environment(), cwd=self.project, capture_output=True, text=True, timeout=timeout_in_seconds)
        if check and completed.returncode != 0:
            raise RuntimeError(f"{command} exited {completed.returncode}: {completed.stderr[-2000:]}{completed.stdout[-2000:]}")
        return completed.stdout

    def process_ids(self):
        wanted = f"{MARK}={self.name}".encode()
        found = []
        for entry in filter(str.isdigit, os.listdir("/proc")):
            try:
                with open(f"/proc/{entry}/environ", "rb") as environment_file:
                    if wanted in environment_file.read().split(b"\0"):
                        found.append(int(entry))
            except OSError:
                continue
        return found

    def kill_processes(self):
        for stop_signal in (signal.SIGTERM, signal.SIGKILL):
            for process_id in self.process_ids():
                try:
                    os.kill(process_id, stop_signal)
                except ProcessLookupError:
                    continue
            time.sleep(1)

    def delete(self):
        self.kill_processes()
        shutil.rmtree(self.folder, ignore_errors=True)


def link_runtime(runtime):
    target = shutil.which(runtime)
    link = os.path.join(ROOT, "shims", runtime)
    if target and not os.path.lexists(link):
        os.symlink(target, link)
