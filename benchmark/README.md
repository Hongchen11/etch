# Benchmark

The first section measures the binary in this repository. Everything under "The prototype" is older and was measured on another machine, so the two sets of numbers cannot be compared.

## The binary

Measured on 27 December 2026 on an AMD Ryzen 5 5600X (12 threads), Ubuntu 24.04, ext4, Blood 0.0.23, release build of 7.1 MB. Each time is a whole process from start to exit, 500 runs after 100 warm up runs.

| What | p50 | p95 |
|---|---|---|
| `/bin/true` | 0.49 ms | 0.55 ms |
| Hook, prompt | 0.93 ms | 1.00 ms |
| Hook, Bash result | 0.95 ms | 1.02 ms |
| Hook, file edit | 0.91 ms | 1.12 ms |
| Hook, Bash result with 1 MB of output | 4.09 ms | 4.38 ms |
| Hook, `Stop` of a 27 event session, nothing new | 2.96 ms | 3.53 ms |
| Hook, `SessionEnd` of the same session | 2.92 ms | 3.50 ms |
| Hook, `Stop` that creates the database and stores memories | 12.6 ms | 15.8 ms |
| Session start, 1,000 memories in the project | 4.56 ms | 7.61 ms |
| Search, 10,000 memories in 50 projects, three terms | 10.3 ms | 10.9 ms |
| Search, 10,000 memories in one project, one term | 18.7 ms | 21.4 ms |
| Search, 10,000 memories in one project, three terms | 37.7 ms | 44.6 ms |

`etch mcp` uses 3.8 MB of memory when idle and 19 MB after searching 10,000 memories. `/bin/true` uses 1.2 MB.

Two targets are missed. A search of 10,000 memories was meant to take under 10 ms, and the synthetic stores take 10 to 38 ms: every word of their small vocabulary matches thousands of rows, and bsqlite has no `bm25` to rank them inside SQLite. Session start is under 5 ms at p50 but not at p95.

Recall on the 36 questions, with the same scoring as below:

| Run | Top 1 | Top 3 | Top 5 | Tokens per search |
|---|---|---|---|---|
| Hooks and rules | 72% | 92% | 97% | 1,247 |
| Rules plus the model summaries | 67% | 97% | 100% | 907 |

The three questions about a value that changed find the new value, but the old one is still returned next to it. The old value lives in goal memories, which are never marked as replaced, and they also hold facts that other questions need. No memory was wrongly marked as replaced: the rules run marks none, and the run with model summaries marks one, the hosted checkout decision.

```sh
blood build etch.main -o build/etch
ETCH_BIN=$PWD/build/etch python3 benchmark/scripts/run_etch.py rules /tmp/etch-benchmark/rules/etch.db
ETCH_BIN=$PWD/build/etch python3 benchmark/scripts/run_etch.py llm /tmp/etch-benchmark/llm/etch.db benchmark/results/llm_memories.json
python3 benchmark/scripts/measure_etch.py build/etch
python3 benchmark/scripts/measure_latency.py --busy-disk build/etch
python3 benchmark/scripts/mcp_handshake.py build/etch
```

## The prototype

These numbers come from the Etch prototype, measured on 27 December 2026 on a cloud Linux machine with 4 CPUs. The prototype ran on Blood 0.0.23. claude-mem was version 17.20.9 from npm, run with an isolated home folder and telemetry off. engram was built from its main branch of 26 December.

### Speed

Every time Claude Code finishes a tool call it runs the memory hook, so the hook sits on the agent's hot path. Etch's hook took a median of 3.9 to 4.5 ms per tool call and 4.0 ms per prompt. claude-mem took 136 ms per tool call and 140 ms per prompt, because each hook starts a script that posts the event to its local HTTP worker. engram does not capture tool calls at all; its prompt hook took 58 ms because it runs bash and curl against its server. For reference, starting `/bin/true` costs 1.2 ms on the same machine.

### Weight

Etch has no background process. engram keeps `engram serve` running at about 17.5 MB, and claude-mem keeps a Bun worker running at 61 to 130 MB. When the agent opens the MCP server, Etch uses 7.8 MB of memory, engram 17.3 MB and claude-mem 82 MB. Installed, Etch is a 5.5 MB binary, engram a 23 MB binary and claude-mem 98 MB from npm plus a 685 MB plugin folder.

### Tokens in every session

The agent pays for every MCP tool definition in every session, before it does anything. Etch exposes 3 tools that cost about 171 tokens. engram exposes 27 tools at about 8,600 tokens and claude-mem 26 tools at about 6,300 tokens, counting four characters per token.

### Recall

The `dataset` folder holds 12 Claude Code sessions from a made-up TypeScript shop called shoplane, replayable as 277 hook events, and 36 questions a developer might ask weeks later. Another agent wrote them without seeing Etch's code. A question counts as answered when every one of its keywords appears in a single returned memory.

With rules alone and no model, Etch put the right memory first for 64% of the questions, in the top 3 for 94% and in the top 5 for 97%, returning about 1,300 tokens per search. Adding one short model summary per session raised that to 69%, 94% and 100%, with about 830 tokens per search. Storing raw events without distilling them only reached 42%, 81% and 86%, which is why the distill rules matter.

To compare search alone, the same curated memories went into both tools. Etch's BM25 found 92% in the top 5 with about 410 tokens per search, and engram's search found 89% with about 490 tokens. The two are close, so search is not where Etch wins; capture, speed and token cost are.

The per-session summaries read about 11,900 tokens for all 12 sessions together. claude-mem sends every full tool call to its observer model, which is at least 50,300 tokens of payload for the same sessions before its own system prompt. That is a floor from the payload size, not a run of its observer.

### What is still wrong

On the 3 questions about a decision that changed later, every variant also returned the old answer. Etch needs to mark a memory as replaced when a newer one contradicts it.

The dataset is small and synthetic. With 27 to 69 memories in the store, a top 5 is a large share of everything, so recall will drop on real projects with thousands of memories. End-to-end recall of claude-mem and engram was not measured, because it needs their observer or a real agent deciding what to save.

## Files

The `results` folder has the raw output of each run. `binary_rules.json`, `binary_llm.json` and `binary_speed.json` are the runs of the binary. `rules.json`, `raw.json`, `llm.json` and `llmonly.json` are the prototype, and `engram_search_any.json` and `engram_search_all.json` are engram's two match modes. `digests.json` holds the per-session text that was summarized, and `llm_memories.json` the memories a model wrote from those digests, outside these scripts. The hook timings for claude-mem and engram were taken by hand, so they have no script.

```sh
python3 benchmark/scripts/run_engram.py benchmark/results/llm_memories.json
```
