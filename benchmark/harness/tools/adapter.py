class Adapter:
    label = ""
    capture = ""
    notes = []

    def configure(self, sandbox):
        pass

    def install(self, sandbox):
        raise NotImplementedError

    def version(self, sandbox):
        raise NotImplementedError

    def reset(self, sandbox):
        pass

    def prepare(self, sandbox):
        pass

    def hooks(self, sandbox):
        return {}

    def hook_variables(self, sandbox):
        return {}

    def mcp_command(self, sandbox):
        return None

    def save(self, sandbox, client, memory):
        raise NotImplementedError

    def finish_seeding(self, sandbox, client):
        pass

    def search(self, sandbox, client, query):
        raise NotImplementedError

    def excluded_paths(self, sandbox):
        return []
