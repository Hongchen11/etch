# Memory

Shared memory for every agent working on this repository. Read it at the start of a task, add to it before you finish.

- One dated line per fact, newest at the bottom of its section: `- 2026-12-27: ...`.
- Only what the next agent needs and cannot find in `documentation/`.
- No secrets or personal data. Keep this file under 300 lines.

## State

- 2026-12-27: The repository is scaffolded: workspace, empty packages, a binary that prints its usage and a landing placeholder. A working prototype with a benchmark exists outside the repository and will come in through feature branches.

## Learned

- 2026-12-27: Blood 0.0.23 cannot keep `str` views in a `const` table. Use a function that returns a `Vec<str>`.
- 2026-12-27: CI needs `blood pkg fetch` before `blood check` on a fresh machine.
- 2026-12-27: Skills were installed with `npx skills add <source> -s <skill> -a codex --copy`. The files were read before committing.
