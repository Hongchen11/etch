import { COMPARED_TOOLS, DATASET } from "@/benchmark/summary";

export const BENCHMARK_TITLE = "Measured";

export const BENCHMARK_LEAD = `Against ${COMPARED_TOOLS.filter((tool) => !tool.startsWith("Etch")).join(", ")}. Shorter is better.`;

export const HOME_METRIC_IDS = ["promptHook", "backgroundMemory", "installedSize", "toolTokens"] as const;

export const CAPTURE_ROW: Record<string, string> = {
  Etch: "Hooks record, rules keep what matters",
  engram: "Only what the agent saves",
  "claude-mem": "Hooks record, a second model reads",
};

export const RECALL_LEAD = `${DATASET.sessions} synthetic sessions, ${DATASET.events} hook events, ${DATASET.questions} questions. claude-mem needs its observer model to capture, so its captured recall was not measured.`;

export const BENCHMARK_LIMITS = [
  "A changed decision saved under a new title, without saying what it replaces, still returns the old memory in every tool, Etch included.",
  `The recall test is small: ${DATASET.sessions} made up sessions and ${DATASET.questions} questions. Expect lower numbers on a real project.`,
  "Some tools put the right memory in the top 5 more often than Etch on the same saved memories.",
];
