# Architecture

Etch gives coding agents a memory that survives between sessions. It is one Blood workspace: the `etch` binary in `applications/etch`, five libraries in `packages/`, and a Next.js landing page in `applications/landing`.

## How a session becomes memory

1. **Capture.** Claude Code, Codex and other agents run a command on every hook. Etch registers `etch hook <event>` for `SessionStart`, `UserPromptSubmit`, `PostToolUse` and `Stop`. Each call reads the hook JSON from stdin, keeps a compact event (the prompt, the command and whether it failed, the file that changed) and exits. There is no background process.
2. **Distill.** When the session stops, rules turn its events into memories without calling a model: the goal and the agent's final answer, a fix (a command that failed and later passed, with the files edited in between), and a preference (a correction the user typed, like "no, never round before tax").
3. **Store.** Events and memories go into one SQLite file, `~/.etch/etch.db`, through Blood's own SQLite engine.
4. **Recall.** On the next session start, Etch prints the newest memories of the project. During the session the agent can call three MCP tools: `etch_search` ranks memories with BM25, `etch_save` stores a decision, `etch_context` lists the newest ones.

## The shared types

Every package talks in the types of `etch.memory`. An `Event` is one hook call: session, project key, agent, kind, tool name, a short body and the time. A `Draft` is a memory that is not stored yet: kind, title, body, and the session and agent that produced it. A `Memory` is a stored draft with its id, project key, creation time, use count and, when a newer memory replaced it, the `superseded_by` id.

A memory is a `goal`, a `fix`, a `preference` or a `decision`. Kinds and agents are enums, and their names are only parsed and printed at the edges.

## Packages and capabilities

Blood checks at compile time which host services each package may use. Etch uses that to keep memory on the machine.

| Package | Namespace | Capabilities | Holds |
|---|---|---|---|
| `packages/memory` | `etch.memory` | none | Event, draft and memory types |
| `packages/capture` | `etch.capture` | none | Hook payload parsing and distill rules |
| `packages/search` | `etch.search` | none | Tokens and BM25 |
| `packages/mcp` | `etch.mcp` | none | JSON-RPC protocol and tool definitions |
| `packages/store` | `etch.store` | Clock, Fs, Stdio | SQLite schema and queries |
| `applications/etch` | `etch` | Clock, Env, Fs, Stdio | Commands that wire everything together |

No package has `.Net`, so no code in Etch can open a connection.

## Planned

- Mark a memory as replaced when a newer one contradicts it.
- Meaning search with static model2vec embeddings next to BM25.
- `etch init` that wires hooks and MCP for Claude Code, Codex, opencode, Cursor and Gemini CLI.
- Importers for claude-mem and engram.
