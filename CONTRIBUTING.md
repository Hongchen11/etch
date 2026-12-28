# Contributing

The source of truth is [documentation/](./documentation/). Start with [workflow.md](./documentation/workflow.md), [architecture.md](./documentation/architecture.md) and [code.md](./documentation/code.md).

## Setup

1. Install Blood 0.0.23 ([instructions](https://github.com/anomalyco/blood#readme)) and Clang 16 or newer.
2. Install Bun 1.4.
3. From the repository root:

```sh
bun install
blood pkg fetch
```

## Branch and pull request flow

- Branch from `main` as `<type>/<what-it-does>`, for example `feature/hook-capture`. Types: `feature`, `fix`, `refactor`, `documentation`, `chore`, `ci`, `test`, `perf`, `build`, `revert`.
- Never commit or push to `main`.
- One topic per pull request. Fill the template, link the issue, get CI green.
- Open the pull request when the branch is reviewed and green. The maintainer merges.

## Commits

One line, no body, no footer: `type(scope): summary`, lowercase and imperative. Example: `fix(capture): hide an unclear secret value to the end of its line`. No co-author or tool attribution lines.

## Checks

Run from the root before opening a pull request:

```bash
blood check
blood test
blood lint
blood build etch.main -o build/etch
bun run check:types
bun run build
```

The opencode plugin tests run with `bun test` in `packages/setup/plugin/opencode`.

## Bugs and ideas

Use the issue templates. Issues are public: never paste keys, tokens or real session contents.

## Security

Report vulnerabilities privately, see [SECURITY.md](./SECURITY.md).

## Conduct

Be respectful and constructive; harassment is not tolerated.
