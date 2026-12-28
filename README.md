<p align="center">
  <img src="branding/banner/banner.svg" alt="etch, the fastest memory for your coding agent">
</p>

Etch gives your coding agent a memory that survives between sessions. It remembers what you decided, what broke and how it was fixed, and the corrections you gave it, so the next session starts where the last one ended instead of from zero.

> Etch is pre-alpha and under construction. It is written in [Blood](https://blood-lang.org) 0.0.23, which is pre-alpha too.

## Install

One command installs the binary and the meaning model, then connects your agents:

```sh
npx etch-memory init
```

Or without Node:

```sh
curl -fsSL https://raw.githubusercontent.com/francogalfre/etch/main/install.sh | sh
```

Check it with `etch doctor` and remove it with `etch uninstall`. The npm package is available from the first release.

## Why another memory

The memories people use today are either heavy or forgetful. claude-mem records everything, but it keeps a worker running and can send every tool call to a second model. engram is a light binary, but it only remembers what the agent decides to save. Etch records every session and stays a single binary with no daemon.

<p align="center">
  <img src="branding/readme/comparison.jpg" alt="Etch compared with nine memory tools on hook latency, tool tokens, memory in use and installed size" width="540">
</p>

| Tool | Hook per call | Tool tokens | Memory in use | Installed size | Top 5 | Right first |
|---|---|---|---|---|---|---|
| Etch | 1.2 ms | 227 | 7.6 MB | 19.7 MB | 32/36 | 26/36 |
| Etch without the model | 1.2 ms | 227 | 7.3 MB | 6.5 MB | 31/36 | 25/36 |
| engram | no hook | 7,599 | 37.1 MB | 23.5 MB | 32/36 | 26/36 |
| claude-mem | 80.7 ms | 6,151 | 601 MB | 1.3 GB | 34/36 | 25/36 |
| agentmemory | 87.7 ms | 7,473 | 398 MB | 1.3 GB | 34/36 | 26/36 |
| Basic Memory | no hook | 8,145 | 612 MB | 561 MB | 32/36 | 20/36 |
| MCP memory server | no hook | 3,460 | 53.2 MB | 26.8 MB | 30/36 | 20/36 |
| mcp-memory-service | no hook | 6,787 | 229 MB | 444 MB | 34/36 | 29/36 |
| mem0 (open source) | no hook | none | 318 MB | 275 MB | 32/36 | 26/36 |
| grep over a notes file | no hook | none | 0.0 MB | 0.0 MB | 31/36 | 22/36 |

Measured on 28 December 2026 on an AMD Ryzen 5 5600X, quiet machine. Hook per call is the wait on one Bash call. Top 5 is the right memory in the top five of 36 questions, right first is the right memory ranked first. Every run, method and reproduction step is in the [benchmark](benchmark/README.md). Not measured: supermemory, OpenMemory, Letta, Zep / Graphiti, cognee and Memro, each needs an account, an API key or a model provider to run.

Etch does not find the most memories. claude-mem, agentmemory and mcp-memory-service find 34 of 36, Etch 32, and mcp-memory-service puts the right one first 29 times, Etch 26. Other losses: grep searches faster (1.3 ms, Etch 2.9 ms) and needs nothing installed, Etch without the model is smaller, and engram has a terminal UI and sync, claude-mem a web viewer. Etch has the lowest hook latency of the tools that hook into every call, and the tools marked no hook add nothing per call. Other tools' results are in [documentation/comparison.md](documentation/comparison.md).

## How it works

Your agent runs `etch hook` on every prompt, tool call and session end. Each call reads the event, writes it to disk and exits, with no daemon and no port.

When the session ends, simple rules keep what matters without calling a model: the goal and the outcome, a command that failed and then passed with the files changed in between, and the corrections you typed. The next session gets the newest memories of the project, the first prompt brings the ones that match it (Claude Code, Codex and Gemini CLI), and the agent can search or save through three MCP tools. Search matches words and meaning, in English and Spanish, with a small local model. A decision saved with the same title, or naming what it replaces, replaces the old one, which stays as history. When Etch is not sure, it keeps both.

A session review by a model is optional and off by default. Turned on, it sends the redacted session to your own Claude account. With it off, nothing leaves your machine: Blood checks at compile time which packages may touch the disk or the network, and none declares the network. The details are in [documentation/architecture.md](documentation/architecture.md).

## Inside the repository

The `etch` binary lives in `applications/etch` and the landing page in `applications/landing`. The libraries live in `packages`, one per concern: shared types, capture, search, storage and the MCP protocol. The benchmark has its own folder, the docs live in `documentation`, and the logo, colors and type live in `branding`.

To work on Etch, read [documentation/workflow.md](documentation/workflow.md).

## License

MIT
