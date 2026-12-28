export type Measure = {
  metricId: string;
  label: string;
  isHigherBetter: boolean;
  maximum?: number;
};

const WAIT_PER_PROMPT: Measure = { metricId: "promptHook", label: "Wait per prompt", isHigherBetter: false };
const CONTEXT_ADDED: Measure = { metricId: "toolTokens", label: "Tokens added to context", isHigherBetter: false };
const MEMORY_IN_USE: Measure = { metricId: "serverMemory", label: "Memory in use", isHigherBetter: false };
const INSTALLED_SIZE: Measure = { metricId: "installedSize", label: "Installed size", isHigherBetter: false };
const SEARCH_LATENCY: Measure = { metricId: "searchLatency", label: "Search latency", isHigherBetter: false };
const TOP_FIVE: Measure = { metricId: "curatedRecall", label: "Right memory in the top 5", isHigherBetter: true, maximum: 100 };
const UPDATED_FIRST: Measure = { metricId: "currentFirst", label: "Updated decision returned first", isHigherBetter: true, maximum: 24 };

export const HOME_MEASURES = [WAIT_PER_PROMPT, CONTEXT_ADDED, MEMORY_IN_USE, INSTALLED_SIZE, SEARCH_LATENCY, TOP_FIVE, UPDATED_FIRST];

export const MEASURE_GROUPS: { name: string; measures: Measure[] }[] = [
  { name: "Speed", measures: [WAIT_PER_PROMPT, { metricId: "toolHook", label: "Wait per command", isHigherBetter: false }, { metricId: "sessionStart", label: "Session start", isHigherBetter: false }, SEARCH_LATENCY] },
  { name: "Weight", measures: [MEMORY_IN_USE, { metricId: "backgroundMemory", label: "Memory when idle", isHigherBetter: false }, INSTALLED_SIZE] },
  { name: "Tokens", measures: [CONTEXT_ADDED, { metricId: "sessionStartTokens", label: "Injected at session start", isHigherBetter: false }, { metricId: "searchTokens", label: "One search", isHigherBetter: false }] },
  { name: "Recall", measures: [TOP_FIVE, UPDATED_FIRST, { metricId: "currentFirstSavedAgain", label: "Saved again: new one first", isHigherBetter: true, maximum: 24 }, { metricId: "isolation", label: "Leaked to another project", isHigherBetter: false, maximum: 5 }] },
];

export const TABLE_TOOLS = ["Etch", "engram", "claude-mem", "mcp-memory-service"];
