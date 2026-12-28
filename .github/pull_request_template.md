## What

<!-- One or two sentences. -->

## Why

<!-- Link the issue: Closes #123 -->

## How to verify

```bash
blood check
blood test
blood lint
blood build etch.main -o build/etch
bun run check:types
bun run build
```

## Not verified

<!-- What you could not check, or "nothing". -->

## Checklist

- [ ] Branch is named `<type>/<what-it-does>`
- [ ] Title is a one-line conventional commit
- [ ] Check, tests, lint, types and build pass
- [ ] The rules in `documentation/code.md` hold
- [ ] Documentation and `.agents/MEMORY.md` are updated
- [ ] No em dashes
- [ ] No secrets and no real session contents in fixtures
- [ ] No co-author or tool attribution line
