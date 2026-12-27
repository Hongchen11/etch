# Architecture

Etch gives coding agents a memory that survives between sessions. It is one Blood workspace: the `etch` binary in `applications/etch`, five libraries and a package of store checks in `packages/`, and a Next.js landing page in `applications/landing`.

## How a session becomes memory

1. **Capture.** Claude Code, Codex and other agents run a command on every hook. Etch registers `etch hook <event>` for `SessionStart`, `UserPromptSubmit`, `PostToolUse` and `Stop`. Each call reads the hook JSON from stdin, keeps a compact event (the prompt, the command and whether it failed, the file that changed) and exits. There is no background process.
2. **Distill.** When the session stops, rules turn its events into memories without calling a model: the goal and the agent's final answer, a fix (a command that failed and later passed, with the files edited in between), and a preference (a correction the user typed, like "no, never round before tax").
3. **Store.** Events and memories go into one SQLite file, `~/.etch/etch.db`, through Blood's own SQLite engine.
4. **Recall.** On the next session start, Etch prints the newest memories of the project. During the session the agent can call three MCP tools: `etch_search` ranks memories with BM25, `etch_save` stores a decision, `etch_context` lists the newest ones.

### Capture

`parse_hook` in `etch.capture` turns one hook call into an `Event` and never fails: a broken payload keeps whatever was read before the broken byte, and an unknown event becomes a short `tool` event. Each agent has its own parser behind that function. Only Claude Code has one today, and the other agents go through it.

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
| `packages/store` | `etch.store` | Clock, Fs, Stdio | SQLite schema and queries, in one folder per concern with tests in `tests/` |
| `packages/store-checks` | `etch.store_checks` | Clock, Fs, Stdio | Programs that stress and measure the store |
| `applications/etch` | `etch` | Clock, Env, Fs, Stdio | Commands that wire everything together |

No package has `.Net`, so no code in Etch can open a connection.

## The store

The hook writes through `record_event`, which opens, inserts one event and closes. `open_store` creates the parent folder, opens the file in WAL mode with `synchronous=NORMAL` and applies the numbered migrations recorded in `schema_version`. An up to date database costs one read of that table. A memory title is unique per project. `memories_search` is an FTS5 index over titles and bodies, kept in step by triggers.

### Limits of bsqlite 0.0.23

- `MATCH` has no `OR`, `NOT`, `NEAR` or `bm25`. `find_candidates` takes the `"a" OR "b"` expression from `etch.search`, searches each term on its own and orders by how many terms matched. BM25 ranking happens in `etch.search`.
- There is no `PRAGMA optimize` and no `ANALYZE`.
- A connection that gets `Busy` can stay busy until it is reopened. `open_store` and `record_event` reopen with a short backoff for up to 5 seconds. Other writes retry on the same connection.
- Closing the last connection always checkpoints the log, which costs an fsync.
- `open_rw_trusted` is used because the default open walks every page of the file.

### Replaced memories

`insert_memory` compares the new draft with the current memories of the same project and kind, using `etch.memory.is_replaced_by`. It is conservative. Goals are never replaced. A preference or decision is replaced when the titles differ only in numbers, or when they share at least two key terms covering half of the old title and the new text announces a change ("replaces", "moved to", "(was", "ya no"). A fix is replaced by a later fix of the same files with a similar title. A change that says none of this stays next to the old memory.

### Retention and size

Raw events are deleted after `DEFAULT_RETENTION_IN_DAYS` (7) with `delete_expired_events`. Memories stay. `compact_store` vacuums the file.

`packages/store-checks/scripts/measure_synthetic_store.sh` builds 100,000 events and 10,000 memories in 50 projects. On a Ryzen 5 5600X with ext4, release build, p50 of 200 runs inside the process:

| What | Result |
|---|---|
| Open, insert one event, close | 4.0 ms |
| Open and find candidates for three terms | 4.2 ms |
| Open and list 20 memories of a project | 1.9 ms |
| File size with every event | 41 MB |
| File size after retention and vacuum | 8 MB |

Measured from outside, process start included, open, insert and close take 5.3 to 5.8 ms at p50 and 7 to 12 ms at p95 on the same disk. That is over the 5 ms budget of a hook. Most of it is the checkpoint on close.

### Concurrent writers

`packages/store-checks/scripts/concurrent_writes.sh` runs 8 writers, each starting 200 processes that call `record_event` on the same database. Ten runs in a row stored 1600 of 1600 events. The median was 2.3 to 2.6 ms and the slowest write 113 ms. With 24 writers on a loaded machine, 19 of 14,400 writes still failed after 5 seconds. CI does not run it yet.

## Planned

- Meaning search with static model2vec embeddings next to BM25.
- `etch init` that wires hooks and MCP for Claude Code, Codex, opencode, Cursor and Gemini CLI.
- Importers for claude-mem and engram.
