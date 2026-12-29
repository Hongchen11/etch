import importlib

TOOL_MODULES = {
    "etch": "tools.hooked.etch",
    "etch_words": "tools.hooked.etch_words",
    "engram": "tools.hooked.engram",
    "claude_mem": "tools.hooked.claude_mem",
    "agentmemory": "tools.hooked.agentmemory",
    "specmem": "tools.hooked.specmem",
    "basic_memory": "tools.servers.basic_memory",
    "mcp_memory": "tools.servers.mcp_memory",
    "memory_service": "tools.servers.memory_service",
    "mem0": "tools.local.mem0_library",
    "notes_grep": "tools.local.notes_grep",
}


def load_tool(name):
    return importlib.import_module(TOOL_MODULES[name]).Tool()
