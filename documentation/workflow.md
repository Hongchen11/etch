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
| `blood build etch.main --release --opt=s -o build/etch` | Builds the binary, optimised for size |
| `uv run tools/meaning/build_model.py --output <path>` | Builds the meaning model file and prints its SHA-256 |
| `uv run tools/meaning/build_fixtures.py` | Rebuilds the small model and golden cases of the meaning tests |
| `bun run dev` | Starts the landing page |
| `bun run build` | Builds the landing page |
| `bun run check:types` | Type checks the landing page |
| `bun test` in `packages/setup/plugin/opencode` | Tests the opencode plugin and checks it matches its Blood template |

## Branches, commits and pull requests

- A new branch from `main` for every change: `<type>/<what-it-does>`.
- One-line commits: `type(scope): summary`, lowercase, imperative, at most 72 characters. No body, no footer, no co-author line.
- Lefthook checks the branch, the commit message, file length and the em dash on every commit.
- Open the pull request when the branch is green and reviewed. The maintainer merges.

## Issues and security

- Bugs and feature requests use the templates in `.github/ISSUE_TEMPLATE/`. Issues are public: never paste keys, tokens or real session contents.
- Pull requests fill `.github/pull_request_template.md` and say what was not verified.
- Report vulnerabilities privately, see [SECURITY.md](../SECURITY.md).

## Install

- `install.sh` downloads the release, checks its SHA-256 and installs `~/.etch/bin/etch` and, when the release has one, the meaning model.
- It adds `export PATH="$HOME/.etch/bin:$PATH"` once to `~/.zshrc`, `~/.bashrc` (`~/.bash_profile` for bash on macOS, whose Terminal opens login shells) or fish's `config.fish`, found by `$SHELL`. `ETCH_NO_MODIFY_PATH=1` skips that and prints the line instead.
- When a terminal is available, even under `curl ... | sh`, it runs `etch init` from `/dev/tty`, which lists the agents found and accepts `n` for none. Without a terminal it prints `etch init` to run later.
- Windows is not supported natively: `install.sh` and the npm launcher stop with a line that says to use WSL. Inside WSL, run the Linux install (`curl ... | sh` or `npx etch-memory init`) and use the agents installed in WSL.
- `ETCH_DOWNLOAD_URL` replaces the release folder, for local tests: a folder with the tarball, `etch-meaning.bin` and `SHA256SUMS.txt`.

## Skills

Restore the locked skills with `npx skills install`. The `blood` skill is copied from `~/.blood/toolchains/v0.0.23/share/skill` without the `.sig` files, so it matches the pinned compiler. `npx skills add anomalyco/blood --skill blood` installs Blood's main branch instead, which can be ahead of the pin.

## Releases

- Push a tag `vX.Y.Z` to start `.github/workflows/release.yml`. Only a tag publishes.
- `gh workflow run release.yml` builds and tests every platform without publishing. Run it before tagging.
- GitHub sometimes gives the macOS job no runner. `release-retry.yml` reruns the failed jobs of a release, up to three times.
- The workflow builds `etch-linux-x86_64`, `etch-linux-arm64` and `etch-macos-arm64`, runs the tests and a smoke run, then publishes the tarballs, `etch-meaning.bin` and `SHA256SUMS.txt` as one GitHub release.
- A separate `model` job builds `etch-meaning.bin` once with `uv run tools/meaning/build_model.py --output dist/etch-meaning.bin`. The model is opaque bytes to the release: it is never committed, and its SHA-256 is listed in `SHA256SUMS.txt`. The release needs `tools/meaning/build_model.py` from the meaning search change.
- Linux x86_64 is built with `BLOOD_CPU=generic` so it runs on older CPUs. Other targets use Blood's default CPU.
- `install.sh` downloads the latest release (or `ETCH_VERSION`), checks the SHA-256 and installs to `~/.etch/bin/etch`. `ETCH_DOWNLOAD_URL` replaces the release base URL for local tests. Then it installs `etch-meaning.bin` to `~/.etch/model/meaning.bin`: it skips the download when the installed file already has the listed SHA-256, and a mismatch is never installed. If only the model fails, the binary stays, one line says etch works by words until the installer runs again, and the exit code is 0. A release without the asset in `SHA256SUMS.txt` is not an error.
- After the GitHub release, the `npm` job publishes `applications/npm` as `etch-memory` with the `NPM_TOKEN` secret. On a tag, it first sets the package version from the tag, and skips with a notice when the secret is missing; the GitHub release is made either way. The build job likewise writes the tag version into the CLI and package files before testing, and the smoke run checks that the binary reports it. Manual runs have no tag and keep the version from the files.
- `applications/npm` publishes `etch-memory` to npm. Its launcher is TypeScript in `src/`, built to `dist/` by `tsc` on `prepack`, and has no runtime dependencies. It downloads the same release binary on first run and reuses `~/.etch/bin/etch` when it exists. `etch init` also installs the model with the same rules as `install.sh`. Other commands, such as `hook` and `mcp`, never download the model and never write to stdout for it. It writes `~/.etch/bin/etch.version` next to the binary, and a newer package replaces a binary whose version file is older. A binary without that file is never touched. `npm test` in `applications/npm` builds and runs the tests on Node.
