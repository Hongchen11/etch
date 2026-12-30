<p align="center">
  <img src="https://raw.githubusercontent.com/francogalfre/etch/main/branding/banner/banner.png" alt="etch, the fastest memory for your coding agent">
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

Check it with `etch doctor` and remove it with `etch uninstall`.

On first run this package downloads the Etch binary for your platform from the matching [GitHub release](https://github.com/francogalfre/etch/releases), checks its SHA-256 and installs it to `~/.etch/bin/etch`. Later runs reuse that binary. `etch init` also installs the meaning model to `~/.etch/model/meaning.bin`, and Etch still works by words without it. Arguments, input, output, exit codes and signals pass through unchanged.

It runs on Linux x64, Linux arm64 and macOS arm64, with Node 18 or newer and no dependencies. On Windows, install and run Etch inside [WSL](https://learn.microsoft.com/windows/wsl/install). Native Windows is not supported.

## Why another memory

The memories people use today are either heavy or forgetful. claude-mem records everything, but it keeps a worker running and can send every tool call to a second model. engram is a light binary, but it only remembers what the agent decides to save. Etch records every session and stays a single binary with no daemon.

<p align="center">
  <img src="https://raw.githubusercontent.com/francogalfre/etch/main/branding/readme/comparison.jpg" alt="Table comparing Etch with nine memory tools: hook latency per call, tool tokens, memory in use, installed size, and the right memory in the top 5 and ranked first across 36 questions. Etch has the lowest hook latency of the tools that hook into every call; claude-mem, agentmemory and mcp-memory-service find more memories." width="840">
</p>

Measured on 28 December 2026 on an AMD Ryzen 5 5600X, quiet machine. Method, every run and how to reproduce them are in the [benchmark](https://github.com/francogalfre/etch/blob/main/benchmark/README.md). Not measured: supermemory, OpenMemory, Letta, Zep / Graphiti, cognee and Memro, each needs an account, an API key or a model provider to run.

Etch does not find the most memories: claude-mem, agentmemory and mcp-memory-service find 34 of 36, Etch 32. grep searches faster and needs nothing installed, and engram has a terminal UI and sync. Other tools' results are in the [comparison](https://github.com/francogalfre/etch/blob/main/documentation/comparison.md).

## How it works

Your agent runs `etch hook` on every prompt, tool call and session end. Each call reads the event, writes it to disk and exits, with no daemon and no port.

When the session ends, simple rules keep what matters without calling a model: the goal and the outcome, a command that failed and then passed with the files changed in between, and the corrections you typed. The next session gets the newest memories of the project, the first prompt brings the ones that match it (Claude Code, Codex and Gemini CLI), and the agent can search or save through three MCP tools. Search matches words and meaning, in English and Spanish, with a small local model. A decision saved with the same title, or naming what it replaces, replaces the old one, which stays as history. When Etch is not sure, it keeps both.

A session review by a model is optional and off by default. Turned on, it sends the redacted session to your own Claude account. With it off, nothing leaves your machine: Blood checks at compile time which packages may touch the disk or the network, and none declares the network. The details are in the [architecture](https://github.com/francogalfre/etch/blob/main/documentation/architecture.md).

## Contributing

Etch is built in the open at [github.com/francogalfre/etch](https://github.com/francogalfre/etch). Issues, ideas and pull requests are welcome, start with [CONTRIBUTING.md](https://github.com/francogalfre/etch/blob/main/CONTRIBUTING.md).

## License

MIT
