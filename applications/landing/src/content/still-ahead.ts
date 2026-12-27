import { DATASET } from "@/benchmark/summary";

export const AHEAD_TITLE = "Where others are ahead";

export const AHEAD_POINTS = [
  "claude-mem has a model watching, a web viewer and team features.",
  "engram has a mature terminal interface and sync between machines.",
  `Both update old memories. The measured prototype did not, on ${DATASET.changedDecisionQuestions} questions.`,
  `The recall test is small: ${DATASET.sessions} made up sessions. Expect less on real projects.`,
] as const;
