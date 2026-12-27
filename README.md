<p align="center">
  <img src="branding/logo/app-icon.svg" width="96" alt="Etch logo">
</p>

<h1 align="center">etch</h1>

<p align="center">The fastest memory for coding agents. Captures every session in 4 ms and keeps only what matters.</p>

> Pre-alpha and under construction. Written in [Blood](https://blood-lang.org) 0.0.23, which is pre-alpha too.

## How it works

1. A hook runs `etch hook <event>` on every prompt, tool call and session end. It writes one compact event to SQLite and exits. No daemon, no port.
2. When the session ends, rules keep what matters without calling a model: the goal and the outcome, fixes, and the corrections you gave the agent.
3. On the next session the agent gets the newest memories, and three MCP tools to search and save more.
4. Capture, search and the MCP protocol have no host capabilities in Blood, so the compiler guarantees they cannot send your memory anywhere.

The details are in [documentation/architecture.md](documentation/architecture.md).

## Repository

| Folder | What it holds |
|---|---|
| `applications/etch` | The `etch` binary |
| `applications/landing` | The landing page, Next.js |
| `packages/memory` | Shared types |
| `packages/capture` | Hook parsing and distill rules |
| `packages/search` | Tokens and BM25 |
| `packages/store` | SQLite storage |
| `packages/mcp` | MCP protocol and tools |
| `documentation` | Architecture, code style and workflow |
| `branding` | Logo, colors and type |

## Development

See [documentation/workflow.md](documentation/workflow.md).

## License

MIT
