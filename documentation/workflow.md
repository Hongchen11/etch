# Workflow

## Setup

1. Install Blood 0.0.23 ([instructions](https://github.com/anomalyco/blood#readme)) and Clang 16 or newer. The workspace pins the version in `workspace.blood`.
2. Install Bun 1.4 for the landing page and the git hooks.
3. From the repository root:

```sh
bun install
blood pkg fetch
```

## Commands

| Command | What it does |
|---|---|
| `blood test` | Runs the Blood tests |
| `blood check` | Type and ownership check of every package |
| `blood lint` | Style and soundness lints, must report zero findings |
| `blood build etch.main -o build/etch` | Builds the binary |
| `uv run tools/meaning/build_model.py --output <path>` | Builds the meaning model file and prints its SHA-256 |
| `uv run tools/meaning/build_fixtures.py` | Rebuilds the small model and golden cases of the meaning tests |
| `bun run dev` | Starts the landing page |
| `bun run build` | Builds the landing page |
| `bun run check:types` | Type checks the landing page |

## Branches, commits and pull requests

- A new branch from `main` for every change: `<type>/<what-it-does>`.
- One-line commits: `type(scope): summary`, lowercase, imperative, at most 72 characters. No body, no footer, no co-author line.
- Lefthook checks the branch, the commit message, file length and the em dash on every commit.
- Open the pull request when the branch is green and reviewed. The maintainer merges.

## Skills

Restore the locked skills with `npx skills install`. The `blood` skill is copied from `~/.blood/toolchains/v0.0.23/share/skill` without the `.sig` files, so it matches the pinned compiler. `npx skills add anomalyco/blood --skill blood` installs Blood's main branch instead, which can be ahead of the pin.

## Releases

- Push a tag `vX.Y.Z` to start `.github/workflows/release.yml`. Nothing else starts it.
- The workflow builds `etch-linux-x86_64`, `etch-linux-arm64` and `etch-macos-arm64`, runs the tests and a smoke run, then publishes the tarballs and `SHA256SUMS.txt` as one GitHub release.
- Linux x86_64 is built with `BLOOD_CPU=generic` so it runs on older CPUs. Other targets use Blood's default CPU.
- `install.sh` downloads the latest release (or `ETCH_VERSION`), checks the SHA-256 and installs to `~/.etch/bin/etch`. `ETCH_DOWNLOAD_URL` replaces the release base URL for local tests.
- `applications/npm` publishes `etch-memory` to npm. Its launcher is TypeScript in `src/`, built to `dist/` by `tsc` on `prepack`, and has no runtime dependencies. It downloads the same release binary on first run and reuses `~/.etch/bin/etch` when it exists. It writes `~/.etch/bin/etch.version` next to the binary, and a newer package replaces a binary whose version file is older. A binary without that file is never touched. The package version must match the release tag. `npm test` in `applications/npm` builds and runs the tests on Node.
