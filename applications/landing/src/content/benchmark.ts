import { COMPARED_TOOLS, DATASET } from "@/benchmark/summary";

export const BENCHMARK_TITLE = "Measured";

export const BENCHMARK_LEAD = `Against ${COMPARED_TOOLS.slice(1).join(", ")}. Shorter is better.`;

export const HOME_METRIC_IDS = ["promptHook", "backgroundMemory", "installedSize", "toolTokens"] as const;

export const CAPTURE_ROW: Record<string, string> = {
  Etch: "Hooks record, rules keep what matters",
  engram: "Only what the agent saves",
  "claude-mem": "Hooks record, a second model reads",
};

export const RECALL_LEAD = `${DATASET.sessions} synthetic sessions, ${DATASET.events} hook events, ${DATASET.questions} questions. End to end recall of claude-mem and engram was not measured.`;

export const BENCHMARK_LIMITS = [
  `The measured prototype did not update old memories: on ${DATASET.changedDecisionQuestions} questions about a changed decision it also returned the old answer.`,
  `The recall test is small: ${DATASET.sessions} made up sessions and ${DATASET.questions} questions. Expect lower numbers on a real project.`,
];
