# Benchmark

These numbers come from the Etch prototype, measured on 27 December 2026 on a cloud Linux machine with 4 CPUs. The prototype ran on Blood 0.0.23. claude-mem was version 17.20.9 from npm, run with an isolated home folder and telemetry off. engram was built from its main branch of 26 December. The scripts here drive the `etch hook`, `etch save` and `etch search` commands, so they will run again once those commands land in this repository.

## Speed

Every time Claude Code finishes a tool call it runs the memory hook, so the hook sits on the agent's hot path. Etch's hook took a median of 3.9 to 4.5 ms per tool call and 4.0 ms per prompt. claude-mem took 136 ms per tool call and 140 ms per prompt, because each hook starts a script that posts the event to its local HTTP worker. engram does not capture tool calls at all; its prompt hook took 58 ms because it runs bash and curl against its server. For reference, starting `/bin/true` costs 1.2 ms on the same machine.

## Weight

Etch has no background process. engram keeps `engram serve` running at about 17.5 MB, and claude-mem keeps a Bun worker running at 61 to 130 MB. When the agent opens the MCP server, Etch uses 7.8 MB of memory, engram 17.3 MB and claude-mem 82 MB. Installed, Etch is a 5.5 MB binary, engram a 23 MB binary and claude-mem 98 MB from npm plus a 685 MB plugin folder.

## Tokens in every session

The agent pays for every MCP tool definition in every session, before it does anything. Etch exposes 3 tools that cost about 171 tokens. engram exposes 27 tools at about 8,600 tokens and claude-mem 26 tools at about 6,300 tokens, counting four characters per token.

## Recall

The `dataset` folder holds 12 Claude Code sessions from a made-up TypeScript shop called shoplane, replayable as 277 hook events, and 36 questions a developer might ask weeks later. Another agent wrote them without seeing Etch's code. A question counts as answered when every one of its keywords appears in a single returned memory.

With rules alone and no model, Etch put the right memory first for 64% of the questions, in the top 3 for 94% and in the top 5 for 97%, returning about 1,300 tokens per search. Adding one short model summary per session raised that to 69%, 94% and 100%, with about 830 tokens per search. Storing raw events without distilling them only reached 42%, 81% and 86%, which is why the distill rules matter.

To compare search alone, the same curated memories went into both tools. Etch's BM25 found 92% in the top 5 with about 410 tokens per search, and engram's search found 89% with about 490 tokens. The two are close, so search is not where Etch wins; capture, speed and token cost are.

The per-session summaries read about 11,900 tokens for all 12 sessions together. claude-mem sends every full tool call to its observer model, which is at least 50,300 tokens of payload for the same sessions before its own system prompt. That is a floor from the payload size, not a run of its observer.

## What is still wrong

On the 3 questions about a decision that changed later, every variant also returned the old answer. Etch needs to mark a memory as replaced when a newer one contradicts it.

The dataset is small and synthetic. With 27 to 69 memories in the store, a top 5 is a large share of everything, so recall will drop on real projects with thousands of memories. End-to-end recall of claude-mem and engram was not measured, because it needs their observer or a real agent deciding what to save.

## Files

The `results` folder has the raw output of each run. `rules.json`, `raw.json`, `llm.json` and `llmonly.json` are the Etch variants, and `engram_search_any.json` and `engram_search_all.json` are engram's two match modes. `digests.json` holds the per-session text that was summarized, and `llm_memories.json` the memories a model wrote from those digests, outside these scripts. The hook timings for claude-mem and engram were taken by hand, so they have no script yet.

To run the Etch variants once the commands exist:

```sh
ETCH_BIN=./etch python3 benchmark/scripts/run_etch.py rules /tmp/etch-benchmark/rules.db
ETCH_BIN=./etch python3 benchmark/scripts/run_etch.py llm /tmp/etch-benchmark/llm.db benchmark/results/llm_memories.json
python3 benchmark/scripts/run_engram.py benchmark/results/llm_memories.json
```
