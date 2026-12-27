# Architecture

Etch gives coding agents a memory that survives between sessions. It is one Blood workspace: the `etch` binary in `applications/etch`, six libraries in `packages/`, and a Next.js landing page in `applications/landing`.

## How a session becomes memory

1. **Capture.** Claude Code, Codex and other agents run a command on every hook. Etch registers `etch hook <event>` for `SessionStart`, `UserPromptSubmit`, `PostToolUse` and `Stop`. Each call reads the hook JSON from stdin, keeps a compact event (the prompt, the command and whether it failed, the file that changed) and exits. There is no background process.
2. **Distill.** When the session stops, rules turn its events into memories without calling a model: the goal and the agent's final answer, a fix (a command that failed and later passed, with the files edited in between), and a preference (a correction the user typed, like "no, never round before tax").
3. **Store.** Events and memories go into one SQLite file, `~/.etch/etch.db`, through Blood's own SQLite engine.
4. **Recall.** On the next session start, Etch prints the newest memories of the project. During the session the agent can call three MCP tools: `etch_search` ranks memories with BM25, `etch_save` stores a decision, `etch_context` lists the newest ones.

### Capture

`parse_hook` in `etch.capture` turns one hook call into an `Event` and never fails: a broken payload keeps whatever was read before the broken byte, and an unknown event becomes a short `tool` event. Each agent has its own event and tool names in `packages/capture/agents/<agent>/`, and they share the field reading, redaction, limits and event building in `packages/capture/payload/`. `documentation/agents.md` lists what each agent sends. The table below uses the Claude Code names.

| Hook | Event kind | Body |
|---|---|---|
| `UserPromptSubmit` | `prompt` | the prompt, up to 2000 bytes |
| `PostToolUse` on `Bash` | `command` or `failed-command` | the command, and for a failure a new line with the output from its first error line |
| `PostToolUse` on `Edit`, `Write`, `MultiEdit`, `NotebookEdit` | `file-change` | the file path |
| `PostToolUse` on other tools | `tool` | the tool name |
| `PostToolUseFailure` on `Bash` | `failed-command` | the command and the error |
| `Stop` | `answer` | the final answer, up to 4000 bytes |

A command failed when the hook says so or its output has an error marker. Commands that only print files or history, such as `tail` or `git log`, are trusted to the hook alone, because the errors they show are not their own.

Every body, the tool name and an unknown event name are redacted before they leave the parser, and always before they are cut, so a cut cannot separate a secret from what marks it. Redaction removes `<private>...</private>` and PEM private key blocks, then scans at most 16 KB of whole lines for:

- known key prefixes, JWTs and long mixed-case random strings;
- values of names containing `KEY`, `TOKEN`, `SECRET` or `PASSWORD` in `NAME=value`;
- `name: value` fields (JSON and YAML) and `--name value` flags whose name ends in `password`, `passwd`, `secret`, `token`, `apikey`, `accesskey` or `privatekey`;
- `Authorization` credentials and long `Bearer` tokens;
- passwords inside URLs.

Git shas, UUIDs, file paths, type names and `key: value` prose are kept. Not covered: fields named only `key` or `auth`, unquoted values with spaces after a colon, short flags such as `-u user:pass` or `-p`, cookies, URL passwords with a raw `/`, lowercase-hex secrets with no name or prefix, and values starting with `$`, `<`, `{` or `[`, which read as placeholders.

### Distill

`distill_session_events` applies three rules and drops repeated titles.

- **Goal:** one for each final answer, holding the prompts that led to it, the answer and the files changed. Turns with nothing useful are dropped.
- **Fix:** a command that failed and later passed, when files were edited in between. It holds the command, the error, what the agent said it did and a last line `files: a, b`.
- **Preference:** a prompt that corrects the agent, in English or Spanish.

## Agent setup

`etch.setup` works on text only: the binary reads and writes the files. `plan_agent_setup` lists the files of one agent, relative to the home directory or the project root, and `add_etch`, `remove_etch` and `has_etch` edit or inspect one of them. Edits are spliced into the existing bytes, so keys, comments, indentation and the hooks of other tools stay, and removing what was added returns the original file. A file that cannot be parsed is refused and left as it was.

| Agent | Hooks | MCP server, user scope | MCP server, project scope |
|---|---|---|---|
| Claude Code | `.claude/settings.json` | `.claude.json` | `.mcp.json` |
| Codex | `.codex/hooks.json` | `.codex/config.toml` | `.codex/config.toml` |
| Cursor | `.cursor/hooks.json` | `.cursor/mcp.json` | `.cursor/mcp.json` |
| Gemini CLI | `.gemini/settings.json` | `.gemini/settings.json` | `.gemini/settings.json` |
| opencode | `.config/opencode/plugins/etch.ts`, project `.opencode/plugins/etch.ts` | `.config/opencode/opencode.json` | `opencode.json` |

opencode has no shell hooks, so its hooks file is the plugin. Its source in `packages/setup/plugin` is a copy of `applications/opencode/plugin/etch.ts`, with the path of the installed binary filled in.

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
| `packages/setup` | `etch.setup` | none | The edits `etch init` and `etch uninstall` make to agent configuration text |
| `packages/store` | `etch.store` | Clock, Fs, Stdio | SQLite schema and queries |
| `applications/etch` | `etch` | Clock, Env, Fs, Stdio | Commands that wire everything together |

No package has `.Net`, so no code in Etch can open a connection.

## Planned

- Mark a memory as replaced when a newer one contradicts it.
- Meaning search with static model2vec embeddings next to BM25.
- `etch init` that wires hooks and MCP for Claude Code, Codex, opencode, Cursor and Gemini CLI.
- Importers for claude-mem and engram.
