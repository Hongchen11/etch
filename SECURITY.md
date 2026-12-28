# Security policy

Etch stores what your coding agent does and edits agent configuration files, so we take reports seriously.

## Reporting a vulnerability

Report it privately through [GitHub private vulnerability reporting](https://github.com/francogalfre/etch/security/advisories/new). Do not open a public issue.

Include what you found, how to reproduce it and what an attacker could do with it.

## Scope

- The `etch` binary in `applications/etch` and every package in `packages/`.
- Redaction in `packages/capture` and import in `packages/import`. Anything that leaks a key, token or password into a journal, a memory, the error log or an MCP reply.
- The MCP server and anything that could let memory text steer an agent or another tool.
- `etch init`, `etch uninstall` and `etch doctor`, including the files, backups and permissions they write.
- `install.sh`, `applications/npm`, the release workflows and dependencies.

## Privacy

Etch keeps journals and memories on your machine, and no package has `.Net`, so the binary does not open network connections. The optional session review, off by default, sends the redacted session to your agent provider and spends its tokens. The installer and npm launcher download the release from GitHub over HTTPS and verify its SHA-256.

How data is stored and protected is in [documentation/architecture.md](./documentation/architecture.md). The optional review is in [documentation/review.md](./documentation/review.md).
