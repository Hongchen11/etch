from core.mcp_client import McpClient


class Adapter:
    label = ""
    capture = ""
    notes = []
    has_hooks = False

    def configure(self, sandbox):
        pass

    def install(self, sandbox):
        raise NotImplementedError

    def version(self, sandbox):
        raise NotImplementedError

    def hooks(self, sandbox):
        return {}

    def hook_variables(self, sandbox):
        return {}

    def mcp_command(self, sandbox):
        return None

    def session_environment(self, sandbox, project):
        return {}

    def session(self, sandbox, project):
        raise NotImplementedError

    def excluded_paths(self, sandbox):
        return []


class Session:
    mcp = None

    def __init__(self, tool, sandbox, project):
        self.tool = tool
        self.sandbox = sandbox
        self.project = project
        self.folder = sandbox.create_project(project)

    def save(self, title, body, kind="decision", evolving=False):
        raise NotImplementedError

    def search(self, query, limit=5):
        raise NotImplementedError

    def change(self, identifier, title, old_body, new_body):
        self.save(title, new_body, evolving=True)

    def history(self, identifier, title, query):
        return "\n".join(self.search(query, 10))

    def finish_seeding(self):
        pass

    def close(self):
        pass


class McpSession(Session):
    def __init__(self, tool, sandbox, project):
        super().__init__(tool, sandbox, project)
        self.mcp = McpClient(tool.mcp_command(sandbox), sandbox, self.folder, tool.session_environment(sandbox, project))

    def close(self):
        self.mcp.close()
