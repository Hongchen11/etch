export type RaceScene = {
  id: string;
  metricId: string;
  tab: string;
  command: string;
  note: string;
  missingLabel: string;
  unit: string;
  slowdown: number | null;
};

export const RACE_TITLE = "Etch against other memory tools";

export const RACE_SCENES: RaceScene[] = [
  { id: "prompt", metricId: "promptHook", tab: "Prompt", command: "etch hook UserPromptSubmit --agent claude-code", note: "how long the agent waits after you press enter", missingLabel: "no hook", unit: "", slowdown: 25 },
  { id: "command", metricId: "toolHook", tab: "Command", command: "etch hook PostToolUse --agent claude-code", note: "how long the agent waits around one Bash call", missingLabel: "no hook", unit: "", slowdown: 25 },
  { id: "tokens", metricId: "toolTokens", tab: "Context", command: "etch mcp", note: "tokens added to every session by tools and instructions", missingLabel: "not measured", unit: " tokens", slowdown: null },
  { id: "memory", metricId: "serverMemory", tab: "RAM", command: "etch mcp", note: "memory held while the agent works", missingLabel: "not measured", unit: "", slowdown: null },
];
