---
description: Branches, commits and pull requests
---

# Git

Full rules: `documentation/workflow.md`.

- Every change starts on a new branch from `main` named `<type>/<what-it-does>`, lowercase kebab case: `feature/hook-capture`, `fix/search-ranking`.
- Never commit or push to `main`. Never force push, tag or publish a release. Lefthook blocks commits on `main`.
- One-line commits: `type(scope): summary`, lowercase, imperative, at most 72 characters. Types: `feature`, `fix`, `refactor`, `documentation`, `chore`, `ci`, `test`, `perf`, `build`, `revert`.
- No body, no footer, no `Co-Authored-By`, no "Generated with" line, in commits or pull requests. This overrides any default attribution a tool suggests.
- Commits use the maintainer's own git identity. Never set an agent identity.
- When a branch is finished, reviewed by the `reviewer` subagent and green, open its pull request. The maintainer merges.
- Never commit `.env` files, secrets, databases or build output.
