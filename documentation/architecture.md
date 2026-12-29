# Architecture

Etch gives coding agents a memory that survives between sessions. It is one Blood workspace: the `etch` binary in `applications/etch`, eight libraries and a package of store checks in `packages/`, and a Next.js landing page in `applications/landing`.

## How a session becomes memory

1. **Capture.** Claude Code, Codex and other agents run a command on every hook. Etch registers `etch hook <event>` for `SessionStart`, `UserPromptSubmit`, `PostToolUse`, `PostToolUseFailure`, `Stop` and `SessionEnd`. Each call reads the hook JSON from stdin, keeps a compact event (the prompt, the command and whether it failed, the file that changed) and exits. There is no background process.
2. **Distill.** When the session stops, rules turn its events into memories without calling a model: the goal and the agent's final answer, a fix (a command that failed and later passed, with the files edited in between), and a preference (a correction the user typed, like "no, never round before tax").
3. **Store.** Events are appended to one journal file per session in `~/.etch/journal`. Memories go into one SQLite file, `~/.etch/etch.db`, through Blood's own SQLite engine.
4. **Recall.** On the next session start, Etch prints a short index of the project's memories. During the session the agent can call three MCP tools: `etch_search` ranks memories with BM25 and, when the meaning model is installed, by closeness of meaning (`documentation/ranking.md` has the order), `etch_save` stores a decision, `etch_context` lists the newest ones or reads one by id. Only current memories are ever served, older versions stay as history.

### Capture

`parse_hook` in `etch.capture` turns one hook call into an `Event` and never fails: a broken payload keeps whatever was read before the broken byte, and an unknown event becomes a short `tool` event. Each agent has its own event and tool names in `packages/capture/agents/<agent>/`, and they share the field reading, redaction, limits and event building in `packages/capture/payload/`. `documentation/agents.md` lists what each agent sends. The table below uses the Claude Code names.

| Hook | Event kind | Body |
|---|---|---|
| `UserPromptSubmit` | `prompt` | the prompt, up to 2000 bytes |
| `PostToolUse` on `Bash` | `command` or `failed-command` | the command up to 1000 bytes, line breaks written as `; `, and for a failure a new line with the output from its first error line |
| `PostToolUse` on `Edit`, `Write`, `MultiEdit`, `NotebookEdit` | `file-change` | the file path |
| `PostToolUse` on other tools | `tool` | the tool name |
| `PostToolUseFailure` on `Bash` | `failed-command` | the command and the error from its first error line |
| `Stop` | `answer` | the final answer, up to 4000 bytes |

A command failed when the hook says so or its output has an error marker. Commands that only print files or history, such as `tail` or `git log`, are trusted to the hook alone, because the errors they show are not their own.

Every body, the tool name and an unknown event name are redacted before they leave the parser, and always before they are cut, so a cut cannot separate a secret from what marks it. Redaction removes `<private>...</private>` and PEM private key blocks, then scans at most 16 KB of whole lines for:

- known key prefixes, JWTs and long mixed-case random strings;
- values of names containing `KEY`, `TOKEN`, `SECRET` or `PASSWORD` in `NAME=value`. A value that starts its line is redacted to the line end. The one exception: in a recorded command of a single line with no quote, backslash, `$$`, backtick or `<<`, a value of letters, digits and `-_./+=:` followed by a space ends there, so what the command runs is kept;
- `name: value` fields (JSON and YAML) and `--name value` flags whose name ends in `password`, `passwd`, `secret`, `token`, `apikey`, `accesskey` or `privatekey`;
- `Authorization` credentials and long `Bearer` tokens;
- passwords inside URLs;
- in a second pass that can only hide more, passwords that the program in front gives away: `curl -u user:password` and `--user`, `mysql -p<password>` (and `mariadb`, `mysqldump`), `sshpass -p`, and `aws configure set aws_secret_access_key` or `aws_session_token`.

Git shas, UUIDs, file paths, type names and `key: value` prose are kept. Not covered: fields named only `key` or `auth`, unquoted values with spaces after a colon, short password flags of any other program, cookies, URL passwords with a raw `/`, lowercase-hex secrets with no name or prefix, and values starting with `$`, `<`, `{` or `[`, which read as placeholders.

### Distill

`distill_session_events` applies four rules and drops repeated titles.

- **Goal:** one for each final answer, holding the prompts that led to it, the answer and the files changed. The body is capped at 6 KB (`etch.memory.cap_body`) and ends with `…` when cut. Turns with nothing useful are dropped. The title leaves out the correcting sentences and starts with `unverified: ` when the last command of the turn that does more than read failed. A title cut for length ends with `…`, and an except, but or unless clause past the cut is kept after it. A session stores no goal unless it changed a file of the project or ran a command that does more than read (`grep`, `find`, `head`, `git log` and the like do not count), so questions never become facts.
- **Fix:** a command that failed and later passed, when files were edited in between. A chain such as `cd x; cat test.js; node test.js` is matched by its last command that does real work (`cd`, `ls`, `cat`, `echo`, `printf` and `pwd` are ignored), and a later run that includes that command counts as passing. The title is that command and the error line. The body holds only that command, up to three error lines, what the agent said it did and a last line `files: a, b`. The error lines start at the first line with a known failure marker. Without one, the error is the last line of the output, after anything the chain printed first. The title holds error output, so what Etch serves names a distilled fix by its command only: the session index never shows the output, and search, the first prompt and `etch_context` quote each line as `command output "..."`.
- **Preference:** only the sentences of a prompt that correct the agent, in English or Spanish. The title holds them whole, and the session index gives it more room than other titles. In a session that did no work, a prompt that asks a question yields none. A request about this turn only, such as "just acknowledge", "do not write code" or "for now", is not a preference unless it says always or never.
- **Decision:** a sentence where the user states one ("we decided to", "let's go with", "change of plan", "we will use", "decidimos", "vamos a usar", "cambio de planes", "mejor usemos"). The title is what follows, without the reason. This is the safety net for an agent that did not call `etch_save`.

A decision is never taken from a question, a doubt or a hypothetical, reported speech, a quotation, a code block, pasted content, a prompt over 1500 bytes or the agent's answer. Precision comes first, so many ways of stating a decision are missed. A prompt whose turn called `etch_save` yields no decision or preference, the agent already stored it.

A request to explain a decision counts as a question. "Actually make" and "let's drop" are common in tasks, so they only count when the sentence also says the old value ("not 60") or what stays ("keep the"). The memory body is the whole sentence, which replacement reads as evidence.

## Agent setup

`etch.setup` works on text only: the binary reads and writes the files. `plan_agent_setup` lists the files of one agent, relative to the home directory or the project root, and `add_etch`, `remove_etch` and `has_etch` edit or inspect one of them. Edits are spliced into the existing bytes, so keys, comments, indentation and the hooks of other tools stay, and removing what was added returns the original file. A file that cannot be parsed is refused and left as it was. Comments and trailing commas are kept. `agent_profile` holds what differs between agents: the title, how to detect it, and for agents that only speak MCP, their file and entry shape.

| Agent | Hooks | MCP server, user scope | MCP server, project scope |
|---|---|---|---|
| Claude Code | `.claude/settings.json` | `.claude.json` | `.mcp.json` |
| Codex | `.codex/hooks.json` | `.codex/config.toml` | `.codex/config.toml` |
| Cursor | `.cursor/hooks.json` | `.cursor/mcp.json` | `.cursor/mcp.json` |
| Gemini CLI | `.gemini/settings.json` | `.gemini/settings.json` | `.gemini/settings.json` |
| opencode | `.config/opencode/plugins/etch.ts`, project `.opencode/plugins/etch.ts` | `.config/opencode/opencode.json` | `opencode.json` |
| Copilot, Devin Desktop, Zed, Amp | none | see `documentation/agents.md` | none |

opencode has no shell hooks, so its hooks file is the plugin. Its source is `packages/setup/plugin/opencode/plugin/etch.ts`. `packages/setup/plugin/opencode_template.blood` holds the same text with the binary path left out, and `packages/setup/plugin/opencode/test/template_test.ts` fails when the two differ.

## Commands

`applications/etch/main.blood` only dispatches to `run_<command>`, one file per command in `commands/<group>/`. Every command exits 0 on success, 1 on failure and 2 on wrong usage, except `etch hook`, which always exits 0 and writes what failed, never payload text, to `~/.etch/errors.log`.

### Where memory lives

The database path is the first of these that is set:

1. the `--database <path>` flag;
2. the `ETCH_DATABASE` environment variable;
3. a `database = <path>` line in `~/.etch/config`;
4. `scope = project` in the same file, which gives `<project>/.etch/etch.db`;
5. `~/.etch/etch.db`.

The journal folder is `journal/` beside the database. The same file takes `context_budget` (400 tokens) and `retention_days` (7). The project of a folder is the folder that holds `.git`, a linked worktree belongs to its main repository, and a folder outside any repository is its own project. Links are resolved first, so a folder opened through a link is the same project.

### The hook path

`etch hook` reads at most 4 MB, appends one line to the journal and exits without opening SQLite. `Stop` and `SessionEnd` distill the session's journal and store the drafts. `SessionStart` prints the index of the project, newest and most used memories in turns within the budget, and then deletes old journals at most once a day.

When nothing matches, `etch_search` and `etch search` say so and print the newest memories of the project as index lines.

A search only reads the database, because reading never waits for the disk (see Reading below), except to fill missing meaning vectors. It appends the ids it returned to `journal/used-memories`, and the next distill adds them to the use counts.

## The shared types

Every package talks in the types of `etch.memory`. An `Event` is one hook call: session, project key, agent, kind, tool name, a short body and the time. A `Draft` is a memory that is not stored yet: kind, title, body, and the session and agent that produced it. A `Memory` is a stored draft with its id, project key, creation time, use count and, when a newer memory replaced it, the `superseded_by` id.

A memory is a `goal`, a `fix`, a `preference` or a `decision`. Kinds and agents are enums, and their names are only parsed and printed at the edges.

## Packages and capabilities

Blood checks at compile time which host services each package may use. Etch uses that to keep memory on the machine.

| Package | Namespace | Capabilities | Holds |
|---|---|---|---|
| `packages/memory` | `etch.memory` | none | Event, draft and memory types |
| `packages/capture` | `etch.capture` | none | Hook payload parsing and distill rules |
| `packages/search` | `etch.search` | none | Tokens, BM25 and the fusion with meaning |
| `packages/meaning` | `etch.meaning` | none | Model file, tokenizer, text vectors and their similarity |
| `packages/mcp` | `etch.mcp` | none | JSON-RPC protocol and tool definitions |
| `packages/setup` | `etch.setup` | none | The edits `etch init` and `etch uninstall` make to agent configuration text |
| `packages/import` | `etch.import` | Clock, Fs, Stdio | Reads claude-mem and engram databases, read only, into Etch drafts |
| `packages/store` | `etch.store` | Clock, Fs, Stdio | Event journal, SQLite schema and queries, in one folder per concern with tests in `tests/` |
| `packages/store-checks` | `etch.store_checks` | Clock, Fs, Stdio | Programs that stress and measure the store |
| `applications/etch` | `etch` | Clock, Env, Fs, Stdio | Commands that wire everything together |

No package has `.Net`, so no code in Etch can open a connection.

## The store

Events are raw and short lived, memories are kept. They are stored apart.

### The journal

The hook calls `append_event`, which opens `<folder>/<session>.jsonl` with `O_APPEND`, writes one JSON line in one write call and closes. There is no lock, no read and no fsync, so parallel hooks cannot block or lose each other's events. A crash of the machine can lose the last events, never the memories.

Events used to go through SQLite. One open, insert and close cost 5.3 to 5.8 ms at p50 and 7 to 12 ms at p95, mostly the checkpoint on close, and with 24 writers some writes still failed after 5 seconds. Both are over what a hook may cost.

The session id comes from an untrusted payload. An id of at most 100 bytes of `A-Z a-z 0-9 - _` names its file as is, any other id is hashed into a name with a dot, so it cannot leave the folder. `read_session_events` skips malformed and half written lines, and recovers the record that follows a half written one on the same line.

`delete_session_journal` removes one session. `delete_journals_before` removes journals not written since a time, `DEFAULT_RETENTION_IN_DAYS` (7) being the default age.

### The database

`open_store` creates the folder and the file, opens it in WAL mode with `synchronous=NORMAL` and applies the numbered migrations recorded in `schema_version`. An up to date database costs one read of that table. A title is unique among the current memories of a project, older versions keep theirs. Migration 2 rebuilds the table to get there, with the same ids, so the history and the search index survive. An older binary can still read an upgraded database but not save to it. `memories_search` is an FTS5 index over titles and bodies, kept in step by triggers. It uses the plain `unicode61` tokenizer: with `porter`, the quoted prefix terms of `etch.search` stopped matching stored words.

The end of a session calls `insert_memories`, which stores every new draft in one transaction. When the database is busy it reopens and tries again for up to a minute.

### Reading

`SessionStart`, `etch search`, `context`, `list`, `show`, `doctor` and the MCP search and context tools use `open_store_for_reading`, a read only connection. It never checkpoints, so it never calls fsync. Closing a writable connection, even one that only read, runs the whole close protocol and syncs the folder, which cost 90 to 580 ms when another process was writing. A database that is missing, older than the schema or unreadable as it is falls back to `open_store`, so a read that is first to meet an older database migrates it, and waits for the disk that once.

Before opening, the reader creates an empty `-shm` index if there is none. A reader deletes an index it created itself, and closing a deleted file took over a second on a busy disk. The next writer that closes alone removes it.

`etch hook UserPromptSubmit` and `PostToolUse` only append to the journal and never sync. `packages/store-checks/scripts/read_paths_never_sync.sh` runs the read paths under strace in CI.

### Writing and what a power cut can lose

`Stop` and `SessionEnd` hold a read only connection open while they write. A writer that does not close last leaves the log alone, so it syncs nothing and the agent waits for no disk. The log is checkpointed by the commit that takes it over 1,000 pages, about one session end in a hundred. The first write to an empty log still costs two fsyncs, and creating the database about ten. The log now stays next to the database, so a copy of the database needs `etch.db-wal` too.

`etch save` and `etch_save` hold the same reader and set `synchronous=FULL`, so a memory someone asked for is synced with one fdatasync before the reply. `etch forget` closes as the only writer, which checkpoints and takes the forgotten text out of the log.

A committed write is in the operating system's cache before it is reported, so a crash or kill of any process loses nothing. A power cut or kernel crash can lose the last seconds of journal lines and of memories stored by a session end. The database stays consistent.

Those memories come back from the journals. After `SessionStart` has printed, `recover_lost_memories` distills again every session with an ended turn whose journal is newer than all of these: the database file, the last `etch forget` (`.durable`) and one minute before the last recovery (`.recovered`). Storing a memory twice is a no-op. A forgotten memory does not return, because `forget` syncs `.durable`.

### Private files

Journals, the database, `-wal` and `-shm` are `0600`. bsqlite creates the last two readable by others, so Etch creates them first and bsqlite keeps their mode; a log an older version left readable is restricted on the next open. A folder Etch creates is `0700`, and so is `.etch`. A folder that already existed, such as the project that holds `--database ./x.db`, keeps its mode.

### Limits of bsqlite 0.0.23

- `MATCH` has no `OR`, `NOT`, `NEAR` or `bm25`. `find_candidates` takes the `"a" OR "b"` expression from `etch.search`, searches each term on its own and orders by how many terms matched, newest first. BM25 ranking happens in `etch.search`.
- There is no `PRAGMA optimize` and no `ANALYZE`.
- A connection that gets `Busy` can stay busy until it is reopened. `open_store` and `insert_memories` reopen with a short backoff. Other writes retry on the same connection.
- Closing the last writable connection checkpoints the log, which costs an fsync. A read only one never does.
- A partial index is never read through, and a second index column is only searched when it directly follows `project`. Migration 3 therefore indexes `(project, created_at)`, `(project, use_count)` and `superseded_by`. The partial unique index on titles stays, it only enforces.
- `IN (...)` scans the table, and `ORDER BY` an indexed column sorts every row before `LIMIT`. Only rowid order stops at the limit, so the newest entries of a large project are first narrowed to a time range.
- `find_candidates` searches the full text index for each term, then reads the best matches by id and keeps those of the project.
- `open_rw_trusted` is used because the default open walks every page of the file.

### Archive

An automatic memory (one a rule saved) that nobody used, its `use_count` still 0, and that is older than 60 days counted from the project's newest memory is archived. The session index leaves it out, and so does the default search (`etch search`, `etch_search`). `etch search --archived` includes archived memories. `etch show <id>` and `etch_context {id}` read them by id.

### Replaced memories

A memory is never edited. A new version is inserted and the old row points to it with `superseded_by`. Search, context, the session index and `etch list` read only current rows. `etch show <id>` prints every older version with its date and agent, `etch_context` with an id returns the same history to the agent, and a search hit that replaced something is marked `(replaces #<id>)`.

What replaces what:

- The same title with another body is always a new version. The same title and body is a no-op.
- `etch.memory.is_replaced_by` compares a new memory with the current ones of the same project and kind. It is conservative, because a wrong replacement hides a true memory. Goals are never replaced. A preference or decision is replaced when the titles differ only in numbers or state another value for the same subject (`X is N`, `X es N`, `X: N`, `X = N`) and both name the same numbered item (`Phase 1` and `Phase 2` are two things), or when they share at least two key terms covering half of the old title and the new title announces a change ("replaces", "moved to", "(was", "ya no", "en vez de"). A change told only in the body does not count, bodies often mention changes to something else. A fix is replaced by a later fix of the same files with a similar title. A preference or decision also goes when the new text moves away from something the old title asks to use ("vitest instead of jest" outdates "use jest").
- A new preference or decision whose body announces a change and names the value it leaves ("Postgres was too slow", "not 60", "drop Redis") replaces an old one that holds that value, when most of the other words of the old title are also in the new title. "store sessions in Postgres" goes, "Postgres holds the orders" stays. Without the old value in the sentence both stay current.
- `etch_save` and `etch save` take `replaces: <id>`. If that id was already replaced, its current version is replaced instead. Saving the same title and body again with `replaces` adds no copy, it only links the old memory.
- Saves and distilled drafts use the title index to check for replacements and restatements across all current rules in the project. A numeric change with no searchable subject falls back to all current memories of the same kind.
- When a save leaves current preferences or decisions about the same subject, the reply names up to three, closest first. It checks restated versions and vector scores first. For rules without scores it tries the newest 16 title matches, then searches all matches if filtering leaves too few. The agent can link two stored memories with `etch_save {"id": <new>, "replaces": <old>}` without sending the text again.
- Without the meaning model, the same subject means shared words. With it, `may_be_outdated` also takes the similarity of the two memories into account: 0.36 alone, 0.2 when the new text announces a change ("now", "moved", "ya no", "agora"), and 0.25 for shared words. Candidates more than 0.1 below the closest are left out. Similarity only asks, it never replaces anything. A decision stored at `Stop` needs no mark for later because the session index already lists both.

A distilled draft never brings a replaced memory back: it is dropped when the same title and body exists in any version, or when its session already stored that title and it was replaced since. An import skips any title that has a version. So a user who goes back to an old value in the very same words through a hook is not heard. What an agent or a person saves on purpose always wins, and returns the old value as a new version.

`etch forget` on the newest version makes the one before it current again. Forgetting an older version keeps its predecessors replaced by the newer one.

What this does not do: a value told in a goal or a fix is history and is never replaced, and a change worded without a marker or a shared term stays next to the old memory until someone passes `replaces`.

### MCP server

`etch_search` and `etch_context` without an id reply within 2400 bytes, at most about 600 tokens of memories, and short memories do not grow to fill it. Each hit is its id, its kind, its title and the sentences of its body that share the words of the query, best hit first with the most room. A title the body already opens with is printed once, and a sentence an earlier hit printed is not repeated. Every place where text was left out is marked with `…`, so sentences that were apart never read as one. `etch_context` with an id returns the whole memory, then every version it replaced with its date and agent. The reply is capped at 6 KB with `…`. It only reads memories of the current project.

The session index lists standing preferences and decisions first, then at most five fixes and goals, which keep a quarter of the budget. Every line ends with the day it was saved, plus `auto` when a rule wrote it and the agent that saved it (`codex`, `claude-code`, ...), and search hits carry the same. The header tells the agent to check memories against the code and to save confirmed choices when they are settled. It leaves out titles that say the same words in the same order, and goals such as "continue" that mean nothing without their session. The budget counts three bytes per token, so a real tokenizer stays under it.

`initialize` answers with short `instructions` that tell the agent when to search and save, and the three tool definitions. A test keeps both under 260 tokens at four characters per token. A save is attributed to the agent named by `clientInfo.name`, matched against `claude`, `codex`, `cursor`, `gemini` and `opencode`. A client that names none of them, and `etch save` in a terminal, count as Claude Code.

### Measurements

Ryzen 5 5600X, ext4, release build.

| What | p50 | p95 |
|---|---|---|
| Process that appends one event, start to exit | 0.74 ms | 0.85 ms |
| Empty process, start to exit | 0.71 ms | 0.82 ms |

`packages/store-checks/scripts/measure_synthetic_store.sh` builds 10,000 memories in 50 projects, a file of 8 MB. p50 of 200 runs inside the process: open and insert 5 memories 6.4 ms, open and find candidates for three terms 4.6 ms, open and list 20 memories of a project 1.7 ms.

`packages/store-checks/scripts/concurrent_writes.sh` runs in CI. 24 processes append 200 events each across 8 sessions, then 24 processes call `insert_memories` at once. Three runs in a row kept 4800 of 4800 events, one intact line each, and 120 of 120 memories.

## Importing

`etch import claude-mem|engram` reads the other tool's SQLite database in place, opened read only in one snapshot, so its write ahead log is included and nothing is written to it. A missing table or column is refused. Every text goes through `etch.capture.redact_secrets` before it is cut and stored.

| Source | Becomes `fix` | `goal` | `preference` | `decision` | Skipped |
|---|---|---|---|---|---|
| claude-mem | `bugfix` | `feature`, `refactor`, `change`, session summaries | none | the other types | `sensitive` |
| engram | `bugfix`, `bug` | `session_summary` and activity types | `preference` | the other types | deleted and superseded rows |

The project key is resolved from the folder the source stored (`sdk_sessions.cwd`, `sessions.directory`), the same way a hook resolves its own. A memory without a folder is reported and left out, until `--project <folder>` matches it by the name of that folder. History is inserted as it was, one transaction per project and without marking replacements. A title already stored in the project, current or replaced, is skipped, so running an import twice adds nothing. 5,000 claude-mem observations in 10 projects take 0.6 to 0.7 s (Ryzen 5 5600X, release build).

## Meaning engine

`etch.meaning` turns text into a vector with a static model: a table from token to vector, with no neural network. `tools/meaning/build_model.py` builds the model file from `minishlab/blink-multilingual-64M` (MIT) at a pinned revision. It keeps the vectors of the 93,748 tokens written in characters up to U+024F, reduced from 256 to 224 dimensions by a PCA rotation, as one 4-bit level per dimension (two per byte) and one scale per token, about 13 MB. The same input gives the same bytes.

The package works on the bytes of that file and needs no capability, so the caller can map it read only. The file holds a header, the character classes and lowercase forms of the original tokenizer, a hash table of tokens and the vectors. `parse_layout` rejects a wrong magic or version, counts out of range and any length that does not add up. Every later read is bounded, so damaged bytes give wrong results, never a crash. Damage inside a section is not detected: the download is verified by its SHA-256.

`tokenize` follows the original BERT tokenizer: the tables are generated by asking it about every Unicode character. Tokens without a vector are kept as text where they can split a word that mixes scripts. The builder also lengthens long vectors a little more (length to the power 1.5), so rare words weigh more. `embed_text` averages the vectors of at most 512 tokens, leaving out punctuation, and quantises the mean to one byte per dimension. `similarity_to_packed` is the cosine between a vector and a stored one, 16 dimensions per SIMD step.

## Setup commands

`etch init`, `etch uninstall` and `etch doctor` are the only commands that touch agent files. `applications/etch/agents/` finds the installed agents, `wiring/` reads and writes their files and `doctor/` holds the checks.

- A file is written atomically with its permissions kept. A symlinked file is resolved first, so a dotfile manager keeps its link.
- The first change of an existing file saves `<file>.etch-backup` beside it. Removal deletes the backup when the file is back to its old bytes.
- A file that did not exist is deleted on removal. Folders created for it stay.
- Hooks call the absolute path of the running binary, or `~/.etch/bin/etch` when it runs from a temporary folder. The program must be named `etch`.
- `etch doctor` runs the steps of one hook inside its own process, so the latency it prints leaves out process start. `etch` declares `.Process` only for the review at session end.

## Meaning search

With `~/.etch/model/meaning.bin` installed, `etch search` and `etch_search` rank by words and by meaning. Without it, or with a broken file, they rank by words alone, exactly as before.

### Vectors

Each memory has one vector of its title and body, 236 bytes with its id and length. They live in `vector_chunks`, 256 records per row, per project and per model. At 10,000 memories, reading one row per vector cost 12.9 ms and reading the chunks 1.1 ms. A packed side file mapped from disk was faster still, but it would be a second derived file with its own permissions, locking and crash recovery.

Vectors are filled after a save, after an import and after a `Stop` or `SessionEnd` hook has replied, newest first, up to 512 at a time (an import fills all). Each fill compares the ids of all current memories of the project with the stored ones, so a gap below a newer vector is filled too. A search fills up to 256 when the project has none or a word match lacks one, so memories stored before the model arrived catch up. Tool hooks never open the model. The first prompt of a session opens it, once, to find the memories that match that prompt (Claude Code, Codex and Gemini CLI only): at most 3 memories, 150 tokens, nothing unless the match is close. Later prompts never open it. Texts are embedded outside the write lock. A new model has another version and its vectors replace the old ones. A forgotten memory loses its vector in the same transaction, a replaced one is skipped when scoring, and only the project's chunks are read.

### Fusion

`fuse_scores` returns nothing unless some memory covers 0.15 of the query words or reaches a similarity of 0.23. A memory stays if its similarity is 0.2 or its coverage 0.15. Its score is the similarity plus at most 0.3 for BM25 relevance, and memories more than 0.3 below the best are dropped. Equal weight reciprocal rank fusion was rejected: it ranked worse than this on questions asked in another language than the memory.

`find_closest_memories` in `etch.store` returns the current memories of a project closest to a text, with their similarity.

### Results

`tools/meaning/dev` holds 65 memories and 95 questions in English, Spanish and Portuguese, used to choose the constants. `benchmark/` is held out and never tuned on.

| Questions | Top 1 | Top 3 | Top 5 |
|---|---|---|---|
| Development, words | 45 of 83 | 60 | 65 |
| Development, words and meaning | 63 of 83 | 74 | 76 |
| Benchmark `rules`, words | 0.667 | 0.833 | 0.861 |
| Benchmark `rules`, words and meaning | 0.833 | 0.889 | 0.889 |
| Benchmark `llmonly`, words | 0.722 | 0.833 | 0.889 |
| Benchmark `llmonly`, words and meaning | 0.694 | 0.889 | 0.889 |

Of the 12 development questions with no answer, words stay silent on 9 and meaning on 8.

`etch search` in one project on a loaded machine, p50 / p95 in ms, and peak memory:

| Memories | Without meaning | With meaning |
|---|---|---|
| 100 | 2.4 / 2.7, 8 MB | 2.3 / 2.7, 10 MB |
| 1,000 | 3.9 / 4.4, 9 MB | 4.4 / 5.0, 11 MB |
| 10,000 | 5.2 / 6.9, 10 MB | 9.4 / 31.4, 17 MB |

At 10,000 memories the vectors add 3 MB to the database.

`etch_save` in a running server and the `Stop` hook, one project, p50 in ms on a loaded machine:

| Memories | `etch_save`, words | `etch_save`, meaning | `Stop`, words | `Stop`, meaning |
|---|---|---|---|---|
| 100 | 4.4 | 5.3 | 4.2 | 6.1 |
| 1,000 | 12.1 | 12.6 | 10.1 | 12.1 |
| 10,000 | 13.5 | 14.2 | 11.5 | 14.0 |

`tools/conflicts/measure.py` saves a new memory against the old one and counts when the reply names it. `dev_pairs.json` chose the constants, `unseen_pairs.json` and the 24 pairs of `benchmark/dataset/changes` were never tuned on. Named old memory, without and with the model:

| Pairs | Changed decision | Same subject, both true | Unrelated save |
|---|---|---|---|
| Development | 5 then 18 of 30 | 13 then 6 of 23 | 0 then 0 of 16 |
| Unseen | 6 then 8 of 15 | 5 then 4 of 9 | 0 then 0 of 6 |
| Benchmark | 10 then 21 of 24 | | |

With all the pairs of a file in one project, an unrelated save names something in 4 of 16 development cases and 0 of 6 unseen ones. The tool hook stays at 0.8 ms. The binary grows by 90 KB and the model file is 27 MB.
