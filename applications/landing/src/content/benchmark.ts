import { DATASET } from "@/benchmark/summary";

export const BENCHMARK_TITLE = "Measured";

export const BENCHMARK_LEAD = "Against claude-mem and engram. Shorter is better.";

export const HOME_METRIC_IDS = ["promptHook", "backgroundMemory", "installedSize", "toolTokens"] as const;

export const CAPTURE_ROW = {
  Etch: "Hooks record, rules keep what matters",
  engram: "Only what the agent saves",
  "claude-mem": "Hooks record, a second model reads",
} as const;

export const RECALL_LEAD = `${DATASET.sessions} synthetic sessions, ${DATASET.events} hook events, ${DATASET.questions} questions. End to end recall of claude-mem and engram was not measured.`;
