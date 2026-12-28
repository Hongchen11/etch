<p align="center">
  <img src="branding/banner/banner.svg" alt="etch, the fastest memory for your coding agent">
</p>

Etch gives your coding agent a memory that survives between sessions. It remembers what you decided, what broke and how it was fixed, and the corrections you gave it, so the next session starts where the last one ended instead of from zero.

> Etch is pre-alpha and under construction. It is written in [Blood](https://blood-lang.org) 0.0.23, which is pre-alpha too.

## Why another memory

The memories people use today are either heavy or forgetful. claude-mem records everything, but it keeps a worker running in the background, sends every tool call to a second model, and adds more than 130 ms to each step of your agent. engram is a light binary, but it only remembers what the agent decides to save, and its 27 tools cost about 8,600 tokens in every session before any work starts.

Etch records every session like claude-mem and stays as light as a single binary. In our benchmark its hook took about 4 ms per tool call, it ran no background process, and its three tools cost about 171 tokens. Today the tools and the instructions that tell the agent when to save cost about 220.

<p align="center">
  <img src="branding/readme/hook-latency.jpg" alt="Hook latency per prompt: etch 4 ms, engram 58 ms, claude-mem 140 ms">
</p>

The full numbers and how we measured them are in [benchmark](benchmark/README.md), and how the other two work is in [documentation/comparison.md](documentation/comparison.md).

## How it works

Your agent runs `etch hook` on every prompt, tool call and session end. Each call reads the event, writes it to a local SQLite file and exits, with no daemon and no port.

When the session ends, simple rules keep what matters without calling a model: the goal and the outcome, a command that failed and then passed with the files changed in between, and the corrections you typed. On the next session the agent gets the newest memories of the project, and it can search or save more through three MCP tools. When a decision changes, the new one replaces the old one, which stays only as history.

Blood checks at compile time which packages may touch the disk or the network. Capture, search and the MCP protocol have no access at all, so the compiler guarantees they cannot send your memory anywhere. The details are in [documentation/architecture.md](documentation/architecture.md).

## Inside the repository

The `etch` binary lives in `applications/etch` and the landing page in `applications/landing`. The libraries live in `packages`, one per concern: shared types, capture, search, storage and the MCP protocol. The benchmark has its own folder, the docs live in `documentation`, and the logo, colors and type live in `branding`.

To work on Etch, read [documentation/workflow.md](documentation/workflow.md).

## License

MIT
