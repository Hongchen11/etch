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

| | Etch | engram | claude-mem |
|---|---|---|---|
| Hook per tool call | 1.2 ms | no hook | 80 ms |
| Hook per prompt | 1.4 ms | 59 ms | 99 ms |
| Search | 2.9 ms | 5.0 ms | 17 ms |
| Tools and instructions | 227 tokens | 7,599 tokens | 6,151 tokens |
| Memory in use | 9 MB | 37 MB | 598 MB |
| Installed | 34 MB | 24 MB | 1,251 MB |
| Right memory in the top 5 | 32 of 36 | 32 of 36 | 34 of 36 |

Ten setups were measured, and other tools beat Etch on some measures. Every figure, every loss and how to reproduce them are in the [benchmark](benchmark/README.md). How the other two work is in [documentation/comparison.md](documentation/comparison.md).

## How it works

Your agent runs `etch hook` on every prompt, tool call and session end. Each call reads the event, writes it to disk and exits, with no daemon and no port.

When the session ends, simple rules keep what matters without calling a model: the goal and the outcome, a command that failed and then passed with the files changed in between, and the corrections you typed. The next session gets the newest memories of the project, the first prompt brings the ones that match it (Claude Code, Codex and Gemini CLI), and the agent can search or save through three MCP tools. Search matches words and meaning, in English and Spanish, with a small local model. A decision saved with the same title, or naming what it replaces, replaces the old one, which stays as history. When Etch is not sure, it keeps both.

A session review by a model is optional and off by default. Turned on, it sends the redacted session to your own Claude account. With it off, nothing leaves your machine: Blood checks at compile time which packages may touch the disk or the network, and none declares the network. The details are in [documentation/architecture.md](documentation/architecture.md).

## Inside the repository

The `etch` binary lives in `applications/etch` and the landing page in `applications/landing`. The libraries live in `packages`, one per concern: shared types, capture, search, storage and the MCP protocol. The benchmark has its own folder, the docs live in `documentation`, and the logo, colors and type live in `branding`.

To work on Etch, read [documentation/workflow.md](documentation/workflow.md).

## License

MIT
