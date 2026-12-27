---
description: Blood rules for the binary and the packages
paths:
  - "**/*.blood"
  - "**/package.blood"
  - "workspace.blood"
---

# Blood

Full rules: `documentation/code.md` and the `blood` skill.

- Read `.agents/skills/blood/SKILL.md` before writing Blood. Run `blood guide` or `blood guide std` when unsure of a name.
- One package per capability boundary. Pure packages keep `caps: []`; only `etch.store` and the binary touch the host. Never add `.Net`.
- Files and folders are `snake_case`, one concept each. Group files in a folder per concern that keeps the package namespace. Tests live in the `tests/` folder of the package as `name_tests.blood`, with titles written as sentences.
- Write `pub` on exported items. `needs` and `fails` carry effects and errors, never name suffixes.
- Inner loop: `blood test`. Before finishing: `blood check`, `blood lint` with zero findings, and `blood build etch.main -o build/etch`.
