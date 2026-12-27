---
description: Code style for every language in the repository
paths:
  - "**/*.blood"
  - "**/*.ts"
  - "**/*.tsx"
  - "**/*.css"
---

# Style

Full rules: `documentation/code.md`.

- No comments in code. When a line really needs one, write a single short line, `// ...`, above it. No blocks, no doc comments, no TODO.
- Names say exactly what the thing is or does: `distill_session_events`, `isTrackingLost`, `timeoutInMilliseconds`. Functions start with a verb. No abbreviations, no filler words like `data`, `info`, `helper` or `util`.
- One function does one thing. Aim for under 20 lines of body, never over 40. Early returns over nesting.
- Lines that belong to the same step stay together. Put one blank line only between steps that do different things: after a guard, before the final return, between unrelated blocks. Never a blank line inside one step.
- Files under 300 lines, aim for under 150. Split into a folder before a file grows past that.
- No `util`, `common`, `helpers` or `misc` folders. Name files after the concept they hold.
