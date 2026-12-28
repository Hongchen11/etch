# Benchmark

## The comparison

A harness in `harness/` installs each memory tool in its own home folder under `~/.cache/etch-bench`, drives it through its own hooks and MCP server with the same inputs, and writes one JSON file per tool.

### Run it

One command, on a quiet machine, from the repository root. It builds Etch, installs every tool from scratch, measures, writes `results/summary.json` and `results/tools/`, and deletes the installs.

```sh
uv run --python /usr/bin/python3 --with tiktoken==0.12.0 benchmark/harness/run.py
```

It needs Blood, Node 22 or newer, Bun, uv, jq, curl and about 4 GB of free disk. It refuses to start when the one minute load average is above 1.5 (`--max-load`), and a tool whose latency rounds ran on a busy machine gets no timing in the summary. `--dry-run` skips both checks, writes to `results/dry-run/` and publishes no timing. A tool that fails does not stop the others. Run the same command again and only the tools that did not finish are measured; `--fresh` measures all of them again. Changing a dataset file makes every tool unfinished, and a new Etch commit makes Etch unfinished.

### Method

| Measure | How |
|---|---|
| Hook latency | The tool's own hook configuration runs the same payloads: one prompt, one Bash call, one edit, one session start. 10 warm up rounds, then 200. Time the agent waits and time until every hook process ends are both kept. |
| Order | Tools of one group take turns, shuffled every round, so they see the same load. Etch is in every group. Load and disk traffic are recorded. |
| Search latency | One question per round through the MCP server. |
| Memory | Proportional set size of every process of the tool, while in use and after 5 idle minutes. |
| Installed size | Everything installed or downloaded, without runtimes, package caches and stored memories. |
| Tokens | Counted with `o200k_base` from tiktoken, the same for every tool. It is not Claude's tokenizer. |
| Etch | Installed as `install.sh` delivers it: the binary and the meaning model at `~/.etch/model/meaning.bin`, both counted in size and memory. A second row, `Etch without the model`, has the binary only. |
| Recall | 42 memories (`dataset/seed_memories.json`) saved through each tool, then 36 questions. A question is answered when all its keywords are in the top 5. |
| Captured recall | 12 sessions replayed through the tool's hooks, without a model, then the same questions. |
| Changed decisions | 24 pairs in `dataset/changes/decisions.json`. Each title states its value, as Etch's instructions ask of an agent. 11 new texts mention the old value, 13 do not. Two trials, below. |
| Control pairs | 8 pairs of look alike decisions that must both survive. |
| Isolation | 5 facts saved in one project and asked from another. |

The two trials differ in what the agent knows:

- **Saved again** (the headline): the new decision is saved under its own title and nothing says what it replaces. This is an agent that changed its mind and does not remember the old memory.
- **Updated**: the decision is changed the way the tool documents. It measures the case where the agent already knows which memory is outdated.

Both are judged on the top 5 for one question: is the new memory returned, does it come before the old one, and is the old one returned at all. The old memory is its old title or old text.

The pairs were rewritten once, on 28 December 2026. In the first version both sides had the same neutral title, and Etch replaces any memory with the same title, so it scored 24 of 24 there. That variant was dropped. The new titles were written before any run of them and without reading Etch's replacement rules.

### Dry run

Run on 28 December 2026 on an AMD Ryzen 5 5600X with other work on the machine (load 6 to 12), so **its timings are not results** and are left out here. The other figures do not depend on load. Etch was run at commit 1c85fc7, with `main` up to #74; versions are in `results/dry-run/summary.json`.

Saved again, without saying what is replaced:

| Tool | New returned | New first | Old still returned |
|---|---|---|---|
| Etch | 21/24 | 4/24 | 23 |
| engram 3.9.0 | 18/24 | 2/24 | 24 |
| claude-mem 17.20.9 | 22/24 | 4/24 | 24 |
| agentmemory 0.9.40 | 21/24 | 2/24 | 24 |
| Basic Memory 1.1.0 | 24/24 | 1/24 | 24 |
| MCP memory server 2.2.4 | 16/24 | 2/24 | 24 |
| mcp-memory-service 14.1.0 | 23/24 | 4/24 | 24 |
| mem0 2.2.1, no model | 24/24 | 3/24 | 24 |
| grep over a notes file | 17/24 | 2/24 | 24 |

No tool handles this. The old title usually shares more words with the question than the new one, so it ranks first. Etch replaced one old memory, c17, on its own. Its misses:

- Old still returned: every pair except c17.
- New not first: c01, c03, c04, c05, c07, c08, c09, c10, c11, c12, c14, c15, c16, c18, c19, c20, c21, c22, c23, c24.

Updated by an agent that knows which memory is outdated:

| Tool | New returned and first | Old still returned | Old readable |
|---|---|---|---|
| Etch | 22/24 | 0 | 24 |
| engram 3.9.0 | 21/24 | 0 | 24 |
| claude-mem 17.20.9 | 4/24 | 24 | 24 |
| agentmemory 0.9.40 | 2/24 | 24 | 24 |
| Basic Memory 1.1.0 | 24/24 | 0 | 0 |
| MCP memory server 2.2.4 | 19/24 | 0 | 0 |
| mcp-memory-service 14.1.0 | 24/24 | 0 | 24 |
| mem0 2.2.1, no model | 24/24 | 0 | 24 |
| grep over a notes file | 19/24 | 0 | 0 |

Where the old memory is gone and the new one is not first, the search did not find the new one: Etch misses c08 and c24 that way. claude-mem and agentmemory have no update call, so their row is a second saved again.

All 8 control pairs survived everywhere. Only the MCP memory server leaked between projects (5 of 5): it has one file for everything.

| Tool | Recall | Memory in use | Installed | Tool and instruction tokens | Session start tokens | Tokens per search |
|---|---|---|---|---|---|---|
| Etch | 32/36 | 8 MB | 7 MB | 227 | 303 | 372 |
| engram | 32/36 | 36 MB | 23 MB | 7,599 | 1,213 | 1,067 |
| claude-mem | 34/36 | 432 MB | 1,250 MB | 6,151 | 676 | 710 |
| agentmemory | 34/36 | 389 MB | 1,310 MB | 7,473 | 0 | 1,570 |
| Basic Memory | 32/36 | 622 MB | 570 MB | 8,145 | 0 | 1,647 |
| MCP memory server | 30/36 | 35 MB | 26 MB | 3,460 | 0 | 3,117 |
| mcp-memory-service | 34/36 | 254 MB | 444 MB | 6,787 | 0 | 764 |
| mem0 | 32/36 | 312 MB | 274 MB | none, library | 0 | 374 |
| grep | 31/36 | 0 | 0 | none | 0 | 362 |

Memory in use changed between dry runs by up to 140 MB (claude-mem 574 MB, then 432 MB), so read it as a size class.

Captured recall without a model: Etch 31/36 (35/36 before #74 shortened search replies, see below), agentmemory 20/36, engram 0/36 (its hooks keep prompts, which its memory search does not return). claude-mem needs its observer model. The other tools have no hooks.

### Etch's misses

Saved memories and captured sessions are different inputs. The saved run is search alone, over 42 summaries a model wrote and the harness saved by hand, the only way to give every tool the same memories. The captured run is what Etch keeps itself from the sessions replayed through its hooks.

| Miss | Run | Reason |
|---|---|---|
| q09 | saved | "raw body" is in none of the 42 memories, no tool answered it |
| q35 | saved | "prerender" is in none of the 42 memories, no tool answered it |
| q05 | saved | asks which file "defines" the tables, the memory says they "live in" it: ranked below five others |
| q21 | saved | asks how to "fill" the database with "sample" products, the memory says "seed" and "fake": ranked below five others |
| q23 | captured | the rule was typed in Spanish and the question is English |
| q03, q17, q20, q27 | captured | missed since #74: `etch_search` now returns the sentences of each memory that match the question, not the whole memory |

q05 and q21 are search misses that tools with embeddings answer. The harness counts the first reply only. #74 reports that one more call, `etch_context` with an id, gives back the four captured answers (35/36), at about 570 tokens per question instead of 1,158. The harness does not make that call.

### Where others beat Etch

- **Updated decisions.** Basic Memory, mcp-memory-service and mem0 returned the new memory first for all 24, Etch for 22.
- **Saved again, new returned.** Basic Memory and mem0 returned the new decision for all 24, mcp-memory-service for 23, claude-mem for 22, Etch for 21. None of them put it first much more often.
- **engram.** It keeps every prompt, and it has a terminal UI and sync.
- **claude-mem.** Found 34 of 36 answers in the same saved memories, Etch found 32. A second model can write memories from a whole session (not measured here). It has a web viewer.
- **agentmemory.** Found 34 of 36 answers in the same saved memories, Etch found 32.
- **Basic Memory.** Memories are markdown files a person can read and edit.
- **MCP memory server.** Stores relations between entities. Injects nothing at session start.
- **mcp-memory-service.** Found 34 of 36 answers and put the right memory first 29 times, Etch 26.
- **mem0.** Injects nothing at session start and has no tool definitions to pay for. A history call for every memory.
- **grep.** Nothing to install, nothing running, and a search costs slightly fewer tokens.

### How each tool was run

- An updated decision uses `replaces` in Etch, the same `topic_key` in engram, `bm_delete` and `bm_write` in Basic Memory, `delete_entities` and `create_entities` in the MCP memory server, `memory_update` with `versioned` in mcp-memory-service and `update` in mem0. claude-mem and agentmemory document no update call, so it is saved again. In grep the old line is removed.
- The MCP memory server matches the whole query as one substring, so the harness also searches each word. Its tokens per search count all those calls.
- mcp-memory-service refuses text it already holds under another project, so the saved again trial uses its own database.
- mem0 runs with `infer=False` and a local embedder, because its default extraction needs a model.
- agentmemory runs without a model provider, its default without an API key.

### Not measured

- **supermemory (local server 0.0.9)**: needs an LLM API key, its installer says so before the first run.
- **OpenMemory (mem0)**: runs as Docker containers and needs an OpenAI API key.
- **Letta**: needs a model provider to create the agents that hold memory.
- **Zep / Graphiti**: Zep Cloud needs an account, Graphiti needs an LLM API key and a graph database.
- **cognee**: needs an LLM API key to build its memory.
- **Memro**: a cloud service that needs an account, nothing was sent to it.

## Etch alone

The sections below are older runs, of older binaries. They are kept because they are the only published timings until the quiet run.

## The binary

Measured at commit 2de00d2 or before, on 27 December 2026 on an AMD Ryzen 5 5600X (12 threads), Ubuntu 24.04, ext4, Blood 0.0.23, release build of 7.1 MB. Commits 6e0a870 (#67) and 0cc7f4a (#66) changed since what a session end writes and what Etch captures: `Stop` and `SessionEnd` no longer wait for the disk (see `documentation/architecture.md`), so the three rows about them are out of date. Each time is a whole process from start to exit, 500 runs after 100 warm up runs.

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
ETCH_BIN=$PWD/build/etch python3 benchmark/scripts/run_etch.py llm /tmp/etch-benchmark/llm/etch.db benchmark/dataset/seed_memories.json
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

The `results` folder has the raw output of each run. `binary_rules.json`, `binary_llm.json` and `binary_speed.json` are the runs of the binary. `rules.json`, `raw.json`, `llm.json` and `llmonly.json` are the prototype, and `engram_search_any.json` and `engram_search_all.json` are engram's two match modes. `digests.json` holds the per-session text that was summarized, and `dataset/seed_memories.json` the memories a model wrote from those digests, outside these scripts. The hook timings for claude-mem and engram were taken by hand, so they have no script.

```sh
python3 benchmark/scripts/run_engram.py benchmark/dataset/seed_memories.json
```
