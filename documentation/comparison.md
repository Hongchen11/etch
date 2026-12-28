# How claude-mem and engram work

This is what claude-mem and engram do, read from their source code on 26 December 2026 (claude-mem 17.20.9, engram from main), and where Etch takes a different path. The numbers behind each claim are in [benchmark/README.md](../benchmark/README.md).

## claude-mem

claude-mem is a TypeScript plugin for Claude Code with about 124 thousand stars. It registers hooks for session start, every prompt, every tool call and session end. Each hook starts a small script that posts the event to a local HTTP worker written in Bun, which stays running in the background.

The worker hands the activity to a second agent, the observer, which by default is Claude Haiku. The observer reads every tool call and writes observations and a session summary. They go into a SQLite file under `~/.claude-mem`, indexed with full-text search and with vectors from the all-MiniLM-L6-v2 model through onnxruntime, and search mixes both with reciprocal rank fusion. At the start of a session it injects an index, and the agent digs deeper in three steps: index, timeline and details.

The result is good memories, but every tool call is paid for twice: once by the agent and once by the observer. The worker, the model runtime and the plugin folder weigh hundreds of megabytes, the hook adds more than 130 ms to every tool call, and the project ships analytics on by default.

## engram

engram, by Gentleman Programming, is a single Go binary with about 8.7 thousand stars. It stores memories in SQLite with full-text search and talks to agents over MCP on stdio, plus an HTTP server and a terminal UI.

engram has no observer. The agent decides what to remember and calls `mem_save` itself, so nothing costs extra tokens behind the scenes, but memory is only as good as the agent's discipline. It exposes more than 25 MCP tools, which is about 8,600 tokens of definitions in every session. It has topic keys to update a memory in place, review dates per memory type, git sync and an optional cloud. Its schema reserves columns for embeddings, but no meaning search was active in the code we read.

## What Etch does differently

Etch captures like claude-mem and stays light like engram. Hooks record every session automatically, but there is no worker and no observer: each hook is the `etch` binary reading the event from stdin, writing to SQLite and exiting in about 4 ms. When the session ends, deterministic rules keep what matters, the goal and the outcome, a command that failed and then passed with the files changed in between, and the corrections the user typed. A model summary per session is optional and off by default.

The agent sees three MCP tools and a short instruction, about 260 tokens, instead of more than 25. Search starts with BM25 and adds static model2vec embeddings written in Blood, with no ONNX and no Python. Blood's capabilities let the compiler prove that capture, search and the MCP protocol cannot open a network connection, so memory stays on the machine unless the user turns sync on in a separate binary.

Migration has to be painless, so Etch will import both claude-mem and engram databases, since both are SQLite with open schemas.

## Where they are still ahead

claude-mem's observer understands sessions that no rule will catch, and it has a web viewer, team features and a large community. engram has a mature terminal UI, sync, and a big Spanish-speaking audience, which is the same audience Etch starts with. Both mark or update old memories in some way, and the Etch prototype does not yet, so it still returns outdated answers when a decision changes.
