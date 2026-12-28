def megabytes(value):
    return round(value / 1_000_000, 1)


def timing(kind, figure="p50_ms"):
    def read(result):
        measured = result.get("latency", {}).get(kind)
        return measured["agent_waits"][figure] if measured else None

    return read


def nested(*keys, convert=None):
    def read(result):
        value = result
        for key in keys:
            value = value.get(key) if isinstance(value, dict) else None
        return convert(value) if convert and value is not None else value

    return read


def definition_tokens(result):
    mcp = result.get("mcp")
    return mcp["definition_tokens"] + mcp["instruction_tokens"] if mcp else None


TIMING_METRICS = (
    ("promptHook", "Hook latency per prompt", "Median time the agent waits when you send a prompt.", timing("prompt"), "{} ms"),
    ("toolHook", "Hook latency per command", "Median time the agent waits around one Bash call.", timing("command"), "{} ms"),
    ("toolHookP95", "Hook latency per command, p95", "95 of 100 Bash calls wait less than this.", timing("command", "p95_ms"), "{} ms"),
    ("sessionStart", "Session start", "Median time the agent waits for the session start hooks.", timing("session_start"), "{} ms"),
    ("searchLatency", "Search latency", "Median time of one search over 42 memories.", timing("search"), "{} ms"),
)

PLAIN_METRICS = (
    ("backgroundMemory", "Memory held in the background", "Proportional set size of everything still running after the idle wait.", nested("memory_after_idle", "megabytes"), "{} MB"),
    ("serverMemory", "Memory while in use", "Everything the tool keeps running while the agent uses it, MCP server included.", nested("memory_while_used", "megabytes"), "{} MB"),
    ("installedSize", "Installed size", "Everything installed or downloaded, without the runtimes and without the memories.", nested("installed_bytes", convert=megabytes), "{} MB"),
    ("toolCount", "MCP tools exposed", "Every definition is loaded into every session.", nested("mcp", "tool_count"), "{}"),
    ("toolTokens", "Tokens of tools and instructions", "What the MCP server adds to every session.", definition_tokens, "{}"),
    ("sessionStartTokens", "Tokens injected at session start", "With the same 42 memories saved.", nested("session_start", "injected_tokens"), "{}"),
    ("searchTokens", "Tokens of one search", "Average over 36 questions, five results asked.", nested("recall", "tokens_per_search"), "{}"),
)


def percent(value):
    return round(value * 100)


QUALITY_METRICS = (
    ("curatedRecall", "Right memory in the top 5, same memories in every tool", "The 42 memories were saved through each tool, then 36 questions were asked.", nested("recall", "recall_at_5", convert=percent), "{}%"),
    ("capturedRecall", "Right memory in the top 5, captured by the tool's own hooks", "12 sessions replayed as hook events, without a model.", nested("capture", "recall_at_5", convert=percent), "{}%"),
    ("currentFirst", "Changed decision: current value first", "24 decisions saved, then changed the way the tool documents, by an agent that knows which memory is outdated.", nested("changes_documented_update", "current_first"), "{} of 24"),
    ("outdatedReturned", "Changed decision: old value still returned", "Lower is better.", nested("changes_documented_update", "outdated_returned"), "{} of 24"),
    ("currentFirstSavedAgain", "Changed decision saved again: current value first", "The new decision is saved under its own title, without saying which one it replaces.", nested("changes_saved_again", "current_first"), "{} of 24"),
    ("outdatedReturnedSavedAgain", "Changed decision saved again: old value still returned", "Lower is better.", nested("changes_saved_again", "outdated_returned"), "{} of 24"),
    ("history", "Changed decision: old value can still be read", "Through any documented call.", nested("changes_documented_update", "history_readable"), "{} of 24"),
    ("controls", "Look alike decisions that both survive", "Pairs that must not overwrite each other.", nested("controls", "both_survived"), "{} of 8"),
    ("isolation", "Memories leaked into another project", "Five facts saved in one project and asked from another. Lower is better.", nested("isolation", "leaked_to_other_project"), "{} of 5"),
)
