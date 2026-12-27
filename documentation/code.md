# Code style

These rules apply to every line of Blood, TypeScript and CSS in this repository. `blood lint` and review enforce them.

## Comments

No comments in code. When a line cannot be understood without one, write a single short line above it:

```blood
// claude code sends the final answer only on Stop
let outcome = text_field(cursor, "last_assistant_message")
```

No comment blocks, no doc comments, no TODO. If a line seems to need more, the fix is a better name, a smaller function or a named constant. Vendored skills are exempt.

## Naming

- Every name says exactly what the thing is or does: `distill_session_events`, not `run`. `is_failed_command`, not `failed`.
- Functions start with a verb. Booleans read as questions: `is_correction`, `has_title`.
- No abbreviations: `configuration`, `database`, `response`. Allowed: `id`, `url`, `json`, `mcp`, `fts`.
- No filler words: `data`, `info`, `item`, `temp`, `value`, `result`, `helper`, `util`, `manager`.
- Numbers carry their unit: `budget_in_bytes`, `timeout_in_milliseconds`.
- Blood: `snake_case` functions and files, `UpperCamel` types, `SCREAMING_SNAKE_CASE` constants. TypeScript: `camelCase`, `PascalCase`, `SCREAMING_SNAKE_CASE`.

## Spacing

Lines that belong to one step stay together. One blank line separates steps that do different things: after a guard, between unrelated blocks and before the final return. Never put a blank line inside a step.

```blood
pub fn keep(mut db: bsqlite.Database, project: str, draft: etch.memory.Draft) needs { std.sys.Fs } fails { bsqlite.Error } {
    if has_title(mut db, project, draft.title)? { return }

    add_memory(mut db, project, draft)?
}
```

## Functions and files

- One function does one thing. Aim for under 20 lines of body, never over 40. Early returns over nesting, two levels at most.
- One concept per file. Files under 300 lines, aim for under 150. Split into a folder before a file grows past that.
- No `util`, `common`, `helpers` or `misc` folders.
- A package keeps only `package.blood` and its core types at the root. Everything else goes in a folder per concern (`redaction/`, `distill/`), with the same namespace as the package. No folder holds more than about ten files.
- Blood tests live in the `tests/` folder of their package as `name_tests.blood`, one fact per `assert`, titles written as sentences.
