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
        self.project = self.project_folder("shoplane")
        self.extra_environment = {}

    def project_folder(self, name):
        return os.path.join(self.folder, "projects", name)

    def create(self):
        for folder in (self.home, self.prefix, os.path.join(ROOT, "shims")):
            os.makedirs(folder, exist_ok=True)
        for runtime in ("node", "npm", "npx", "bun", "uv", "uvx"):
            link_runtime(runtime)
        self.create_project("shoplane")

    def create_project(self, name):
        folder = self.project_folder(name)
        if not os.path.exists(os.path.join(folder, ".git")):
            os.makedirs(folder, exist_ok=True)
            subprocess.run(["git", "init", "-q", folder], check=True)
        return folder

    def environment(self):
        search_path = [os.path.join(self.home, ".local", "bin"), os.path.join(self.prefix, "bin"), os.path.join(ROOT, "shims"), "/usr/bin", "/bin"]
        return {
            "HOME": self.home,
            "PATH": ":".join(search_path),
            "LANG": "C.UTF-8",
            "npm_config_cache": os.path.join(ROOT, "caches", "npm"),
            "BUN_INSTALL_CACHE_DIR": os.path.join(ROOT, "caches", "bun"),
            "UV_CACHE_DIR": os.path.join(ROOT, "caches", "uv"),
            "UV_LINK_MODE": "copy",
            "DO_NOT_TRACK": "1",
            MARK: self.name,
            **self.extra_environment,
        }

    def run(self, command, stdin_text=None, timeout_in_seconds=900, check=True, folder=None):
        completed = subprocess.run(command, input=stdin_text, env=self.environment(), cwd=folder or self.project, capture_output=True, text=True, timeout=timeout_in_seconds)
        if check and completed.returncode != 0:
            raise RuntimeError(f"{command} exited {completed.returncode}: {completed.stderr[-2000:]}{completed.stdout[-2000:]}")
        return completed.stdout

    def process_ids(self):
        running = [int(entry) for entry in os.listdir("/proc") if entry.isdigit() and int(entry) != os.getpid()]
        found = {process_id for process_id in running if self.owns(process_id)}
        parents = {process_id: parent_of(process_id) for process_id in running}
        while True:
            children = {process_id for process_id, parent in parents.items() if parent in found} - found
            if not children:
                return sorted(found)
            found |= children

    # some daemons drop their environment, so their command line and folder count too
    def owns(self, process_id):
        folder = self.folder.encode() + b"/"
        try:
            with open(f"/proc/{process_id}/environ", "rb") as environment_file:
                if f"{MARK}={self.name}".encode() in environment_file.read().split(b"\0"):
                    return True
            with open(f"/proc/{process_id}/cmdline", "rb") as command_line:
                if folder in command_line.read():
                    return True
            return os.readlink(f"/proc/{process_id}/cwd").encode().startswith(folder)
        except OSError:
            return False

    def kill_processes(self):
        for stop_signal in (signal.SIGTERM, signal.SIGKILL):
            for process_id in self.process_ids():
                try:
                    os.kill(process_id, stop_signal)
                except ProcessLookupError:
                    continue
            time.sleep(1)

    def install_python_packages(self, *packages):
        environment_folder = os.path.join(self.prefix, "venv")
        self.run(["uv", "venv", "--quiet", "--python", "/usr/bin/python3", environment_folder])
        self.run(["uv", "pip", "install", "--quiet", "--python", os.path.join(environment_folder, "bin", "python"), *packages])

    def delete(self):
        self.kill_processes()
        shutil.rmtree(self.folder, ignore_errors=True)


def link_runtime(runtime):
    target = shutil.which(runtime)
    link = os.path.join(ROOT, "shims", runtime)
    if target and not os.path.lexists(link):
        os.symlink(target, link)


def parent_of(process_id):
    try:
        with open(f"/proc/{process_id}/stat") as status:
            return int(status.read().rsplit(")", 1)[1].split()[1])
    except (OSError, ValueError):
        return 0
