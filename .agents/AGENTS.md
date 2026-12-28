# Etch

Etch is the fastest memory for coding agents. A hook captures every session in about 4 ms, rules keep only what matters, and three MCP tools let the agent search it. It is one small binary written in Blood, with no daemon and no network access.

All project documentation lives in `documentation/`. If a rule is not written there, it is not a rule.

| file | what it covers | read it before |
| --- | --- | --- |
| `documentation/architecture.md` | How Etch works, packages and capabilities | creating or moving any file |
| `documentation/code.md` | Naming, comments, spacing, functions, Blood and TypeScript | writing any line of code |
| `documentation/workflow.md` | Commands, hooks, branches, commits, pull requests | committing or opening a pull request |
| `documentation/review.md` | The opt-in review at session end: config, the Claude call, what it may change | changing review, `etch init` or the SessionEnd hook |

## Shared memory

`.agents/MEMORY.md` is the memory every agent shares across sessions. Read it at the start of every task. Before you finish, add what the next agent needs and could not find in `documentation/`: a dated line, short, in English. Never secrets or personal data.

## Rules that apply to every change

- Work on a branch named `<type>/<what-it-does>`, never on `main`.
- Commits are one line, `type(scope): summary`. No body, no footer, no co-author line, no tool attribution.
- No comments in code, except one short `// ...` line when a line cannot be understood without it.
- Descriptive names, small functions, blank lines only between unrelated steps. Files under 300 lines.
- Pure packages keep `caps: []`. Nothing in Etch gets `.Net`.
- Never use the em dash character.

## Where things live

- Path-scoped rules: `.agents/rules/`.
- Skills: `.agents/skills/`, locked in `skills-lock.json` and restored with `npx skills install`. The `blood` skill is the v0.0.23 copy from the toolchain and is not in the lock.
- Subagents: `.agents/agents/`.
- Claude Code reads all of this through `.claude/`, which only holds symlinks and its own settings.

## Skills worth loading

| skill | when |
| --- | --- |
| `blood` | any `.blood` file, `package.blood` or `workspace.blood` |
| `clean-code` | writing or reviewing any code |
| `frontend-design`, `vercel-react-best-practices`, `web-design-guidelines` | `applications/landing` |
| `caveman`, `ultracave`, `megacave` | when the maintainer asks for short answers. Never for code, commits, docs or pull requests |
| `find-skills` | before adding a skill |
