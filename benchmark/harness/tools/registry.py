import importlib

TOOL_NAMES = ("etch", "engram", "claude_mem", "agentmemory", "basic_memory", "mcp_memory", "grep_transcripts")


def load_tool(name):
    return importlib.import_module(f"tools.{name}").Tool()
