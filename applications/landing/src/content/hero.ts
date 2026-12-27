import { readBarText } from "@/benchmark/summary";

export const HERO_TITLE = "The fastest memory for coding agents.";

export const HERO_LEAD = "A hook records every session. Rules keep what matters.";

export const HERO_STATS = [
  { label: "per prompt", text: readBarText("promptHook", "Etch") },
  { label: "installed", text: readBarText("installedSize", "Etch") },
  { label: "MCP tools", text: readBarText("toolCount", "Etch") },
] as const;
