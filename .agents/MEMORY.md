# Memory

Shared memory for every agent working on this repository. Read it at the start of a task, add to it before you finish.

- One dated line per fact, newest at the bottom of its section: `- 2026-12-27: ...`.
- Only what the next agent needs and cannot find in `documentation/`.
- No secrets or personal data. Keep this file under 300 lines.

## State

- 2026-12-27: The repository is scaffolded: workspace, empty packages, a binary that prints its usage and a landing placeholder. A working prototype with a benchmark exists outside the repository and will come in through feature branches.
- 2026-12-28: v0.1.0 is released and `etch-memory@0.1.0` is on npm. A new publish shows only `0.0.0-stage` for a few minutes.

## Learned

- 2026-12-27: Blood 0.0.23 cannot keep `str` views in a `const` table. Use a function that returns a `Vec<str>`.
- 2026-12-27: CI needs `blood pkg fetch` before `blood check` on a fresh machine.
- 2026-12-27: Skills were installed with `npx skills add <source> -s <skill> -a codex --copy`. The files were read before committing.
- 2026-12-27: `str` slices need `.clone()` to be returned, a literal `$` is written `$$`, `Vec` has no `.iter()`, and `dbg` is stripped in `--release`.
- 2026-12-27: `blood test` runs from the workspace root, so fixtures are read with paths from there. A pure package reads them with `test_caps: [.Fs]`.
- 2026-12-27: `build_match_expression` emits quoted prefix terms, so the FTS5 table must keep the default `unicode61` tokenizer.
- 2026-12-27: The npm name `etch` is taken, so the package is `etch-memory`.
- 2026-12-28: The site is https://tryetch.site.
- 2026-12-28: In the landing, apply reduced motion only after mount or in CSS, or the server and client render differ.
- 2026-12-28: macOS release runners can stay queued for long. Rerun only the failed jobs, not the whole release.
- 2026-12-28: The model at `~/.cache/etch-work/meaning-engine/meaning.bin` in the shared agent brief is format v1 and is ignored. Build one with `tools/meaning/build_model.py`.
- 2026-12-28: End to end, `install.sh` accepts a `file://` `ETCH_DOWNLOAD_URL` but the npm package needs `http://`. Claude Code can be tried without its user config with `--setting-sources "" --settings <file> --mcp-config <file> --strict-mcp-config` and hooks run as `env HOME=<temporary> etch`.
- 2026-12-28: `.agents/skills/**` is marked `linguist-vendored`.
- 2026-12-29: The release macOS job runs on `macos-15`. `macos-26` and `macos-latest` got no runner that day, `macos-14` is retired. Check the label against the runner-images README before changing it.
- 2026-12-29: Branch names cannot hold dots, the lefthook branch check rejects them.
- 2026-12-28: Goal bodies and `etch_context {id}` are capped at 6 KB (`packages/memory/text/body_cap.blood`). Archived automatic memories are skipped by default search, `etch search --archived` includes them.
- 2026-12-29: Native Windows is refused with a WSL hint by `install.sh` and `applications/npm/src/release/platform.ts`. Blood 0.0.23 lists Windows x86-64 as experimental (needs MSVC, lld-link, Windows SDK) and could not be verified here, so no Windows release job exists yet.
- 2026-12-29: SpecMem is SuperagenticAI/specmem on PyPI (`specmem==1.0.0`), a benchmark adapter in `benchmark/harness/tools/hooked/specmem.py`. Its CLI `remember` and MCP `recall` are used. `blood` and `clang` are not installed on the dev machine, so `run.py` cannot build Etch there. An npm package also named `specmem` (hardwicksoftware, pgvector) is a different project and was not benchmarked.
- 2026-12-29: Save guidance is in `packages/mcp/reply/tool_definitions.blood` (initialize `instructions`, tool descriptions, under the 260-token test) and in the session index header (`applications/etch/output/index/session_index.blood`). Without clang, `blood test` refuses 165 cases; `blood test --engine vm` runs the rest.
- 2026-12-29: `blood test --engine vm` runs only pure tests, host tests need clang 16+ (`blood test` refuses them without it). A saved memory has an empty `session_id`; hits and index lines name the saving agent.
- 2026-12-30: The npm README (`applications/npm/README.md`) mirrors the root README with absolute `raw.githubusercontent.com` image URLs and github.com links, because npm does not resolve repository paths. It uses `branding/banner/banner.png`; rerender it from `banner.svg` when the banner changes. npm shows a new README only after the next published version.
