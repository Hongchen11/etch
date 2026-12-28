import { DATASET } from "@/benchmark/summary";

export const WEIGHT_TITLE = "Light on disk and on context";

export const WEIGHT_CHARTS = [
  { metricId: "installedSize", tab: "Installed size" },
  { metricId: "searchTokens", tab: "Tokens per search" },
  { metricId: "sessionStartTokens", tab: "Tokens at start" },
  { metricId: "sessionStart", tab: "Session start" },
];

export const LOSSES_TITLE = "Where others win";

export const LOSSES_LEAD = "Recall and search speed are not Etch's best numbers.";

export const LOSSES = [
  { metricId: "curatedRecall", title: "Right memory in the top 5", isHigherBetter: true, maximum: 100 },
  { metricId: "currentFirst", title: "Updated decision returned first", isHigherBetter: true, maximum: 24 },
  { metricId: "searchLatency", title: "Search latency", isHigherBetter: false, maximum: null },
];

export const RIGHT_FIRST_PREFIX = "Put the right memory first";

export const LOWER_IS_BETTER_RECALL = ["outdatedReturnedSavedAgain", "outdatedReturned", "isolation"];

export const BENCHMARK_LIMITS = [
  "A changed decision saved under a new title, without saying what it replaces, still returns the old memory in every tool, Etch included.",
  `The recall test is small: ${DATASET.sessions} made up sessions and ${DATASET.questions} questions. Expect lower numbers on a real project.`,
  "claude-mem needs its observer model to capture, so its captured recall was not measured.",
];
