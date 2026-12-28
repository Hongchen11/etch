# Benchmark

A harness in `harness/` installs each memory tool in its own home folder under `~/.cache/etch-bench`, drives it through its own hooks and MCP server with the same inputs, and writes one JSON file per tool.

## Run it

One command, on a quiet machine, from the repository root. It builds Etch, installs every tool from scratch, measures, writes `results/summary.json` and `results/tools/`, and deletes the installs.

```sh
uv run --python /usr/bin/python3 --with tiktoken==0.12.0 benchmark/harness/run.py
```

It needs Blood, Node 22 or newer, Bun, uv, jq, curl and about 4 GB of free disk. It refuses to start when the one minute load average is above 1.5 (`--max-load`), and a tool whose latency rounds ran on a busy machine gets no timing in the summary. `--dry-run` skips both checks, writes to `results/dry-run/` and publishes no timing. A tool that fails does not stop the others. Run the same command again and only the tools that did not finish are measured; `--fresh` measures all of them again. Changing a dataset file makes every tool unfinished, and a new Etch commit makes Etch unfinished.

## Method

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

## Results

Run on 28 December 2026 on an AMD Ryzen 5 5600X (12 threads, 16 GB), Ubuntu 24.04. Etch was built at commit e99ae1a (`main` at dfacf60 plus the harness), Blood 0.0.23. One run of every tool, every tool quiet by the harness rules (median load 1.4 to 2.3 during the latency rounds, which includes the rounds themselves). Raw output is in `results/`.

| Tool | Version | Right memory in top 5 | Put first | New decision first (updated) | Hook per Bash call | Hook per prompt | Search | Tools and instructions | Per search | Memory in use | Installed |
|---|---|---|---|---|---|---|---|---|---|---|---|
| Etch | 0.1.0 | 32/36 | 24/36 | 22/24 | 1.2 ms | 1.4 ms | 2.9 ms | 227 | 278 | 8.7 MB | 34.4 MB |
| Etch without the model | 0.1.0 | 31/36 | 25/36 | 22/24 | 1.2 ms | 1.4 ms | 2.2 ms | 227 | 353 | 8.5 MB | 7.7 MB |
| engram | 3.9.0 | 32/36 | 26/36 | 21/24 | no hook | 59.2 ms | 5.0 ms | 7,599 | 1,069 | 37.0 MB | 23.5 MB |
| claude-mem | 17.20.9 | 34/36 | 25/36 | 4/24 | 79.9 ms | 98.5 ms | 17.2 ms | 6,151 | 710 | 597.9 MB | 1250.8 MB |
| agentmemory | 0.9.40 | 34/36 | 26/36 | 2/24 | 90.3 ms | 89.7 ms | 12.0 ms | 7,473 | 1,564 | 386.2 MB | 1310.4 MB |
| Basic Memory | 1.1.0 | 32/36 | 20/36 | 24/24 | no hook | no hook | 33.7 ms | 8,145 | 1,662 | 606.4 MB | 566.3 MB |
| MCP memory server | 2.2.4 | 30/36 | 20/36 | 19/24 | no hook | no hook | 2.9 ms | 3,460 | 3,117 | 50.4 MB | 26.8 MB |
| mcp-memory-service | 14.1.0 | 34/36 | 29/36 | 24/24 | no hook | no hook | 10.6 ms | 6,787 | 764 | 219.8 MB | 444.1 MB |
| mem0 (open source) | 2.2.1 | 32/36 | 26/36 | 24/24 | no hook | no hook | 10.4 ms | none | 374 | 341.3 MB | 274.8 MB |
| grep over a notes file | 3.11 | 31/36 | 22/36 | 19/24 | no hook | no hook | 1.3 ms | none | 362 | 0.0 MB | 0.0 MB |

Changed decision saved again under its own title, without saying what it replaces (24 pairs):

| Tool | New returned | New first | Old still returned |
|---|---|---|---|
| Etch | 19 | 7 | 23 |
| Etch without the model | 21 | 11 | 23 |
| engram | 18 | 2 | 24 |
| claude-mem | 22 | 4 | 24 |
| agentmemory | 21 | 2 | 24 |
| Basic Memory | 24 | 1 | 24 |
| MCP memory server | 16 | 2 | 24 |
| mcp-memory-service | 23 | 4 | 24 |
| mem0 (open source) | 24 | 3 | 24 |
| grep over a notes file | 17 | 2 | 24 |

- Captured recall without a model (sessions replayed through hooks): Etch 33/36, Etch without the model 31/36, agentmemory 20/36, engram 0/36 (its hooks keep prompts, which its search does not return). claude-mem needs its observer model. The other tools have no hooks.
- After an update the old memory is still returned only by claude-mem and agentmemory (24 of 24), which have no update call. It can still be read in Etch, engram, claude-mem, agentmemory, mcp-memory-service and mem0.
- All 8 control pairs survived everywhere. Only the MCP memory server leaked between projects (5 of 5): it has one file for everything.
- Tokens at session start: Etch 303, claude-mem 676, engram 1,213, the others inject nothing.

## Where others beat Etch

| Measure | Etch | Better | Cause |
|---|---|---|---|
| Right memory in the top 5, same memories | 32/36 | claude-mem, agentmemory, mcp-memory-service 34/36 | q09 and q35 are in no memory and no tool answers them. q20 and q36 are lost with the model on: Etch without it finds them, so memories close in meaning push the right one below five. |
| Right memory first | 24/36 | mcp-memory-service 29, engram, agentmemory, mem0 26, claude-mem 25, Etch without the model 25 | Likely the meaning model: a static table of token vectors, not a sentence encoder. |
| New decision first after an update | 22/24 | Basic Memory, mcp-memory-service, mem0 24/24 | c08 and c24: the new text shares no words with the question and the search does not return it. |
| New decision first, saved again | 7/24 | Etch without the model 11/24 | Meaning ranks the old memory, whose title answers the question directly, above the new one. Other tools get 4 at most. |
| Search latency | 2.9 ms | grep 1.3 ms, Etch without the model 2.2 ms | grep scans one text file. The model adds embedding the query and reading vectors. |
| Installed size | 34.4 MB | grep 0, Etch without the model 7.7, engram 23.5, MCP memory server 26.8 MB | The meaning model is 26.7 MB of it. |
| Memory in use | 8.7 MB | grep 0, Etch without the model 8.5 MB | An MCP server process is running. grep has none. |
| Tool definitions and session start tokens | 227 and 303 | grep and mem0 have no tools, several tools inject nothing at start | Etch exposes three tools and injects the project's memories on purpose. |

No tool stops returning the old decision when it is saved again without saying what it replaces: Etch returns it for 23 of 24, every other tool for 24. Etch drops it only on the same title or an explicit `replaces`, and otherwise keeps both.

Also not measured but real: engram has a terminal UI and sync, claude-mem has a web viewer and a model that writes memories from whole sessions, Basic Memory's memories are markdown files a person can edit, the MCP memory server stores relations.

## How each tool was run

- An updated decision uses `replaces` in Etch, the same `topic_key` in engram, `bm_delete` and `bm_write` in Basic Memory, `delete_entities` and `create_entities` in the MCP memory server, `memory_update` with `versioned` in mcp-memory-service and `update` in mem0. claude-mem and agentmemory document no update call, so it is saved again. In grep the old line is removed.
- The MCP memory server matches the whole query as one substring, so the harness also searches each word. Its tokens per search count all those calls.
- mcp-memory-service refuses text it already holds under another project, so the saved again trial uses its own database.
- mem0 runs with `infer=False` and a local embedder, because its default extraction needs a model.
- agentmemory runs without a model provider, its default without an API key.

## Not measured

- **supermemory (local server 0.0.9)**: needs an LLM API key, its installer says so before the first run.
- **OpenMemory (mem0)**: runs as Docker containers and needs an OpenAI API key.
- **Letta**: needs a model provider to create the agents that hold memory.
- **Zep / Graphiti**: Zep Cloud needs an account, Graphiti needs an LLM API key and a graph database.
- **cognee**: needs an LLM API key to build its memory.
- **Memro**: a cloud service that needs an account, nothing was sent to it.


## Latency in CI

`ci/compare.py`, with the helpers in `scripts/`, compares the hook latency of a change with its base. It is not part of the comparison above.
