import { readBarText } from "@/benchmark/summary";

export const HERO_TITLE = "The fastest memory for coding agents.";

export const HERO_LEAD = "A hook records every session. Rules keep what matters.";

export const HERO_STATS = [
  { label: "per prompt", text: readBarText("promptHook", "Etch") },
  { label: "installed", text: readBarText("installedSize", "Etch") },
  { label: "MCP tools", text: readBarText("toolCount", "Etch") },
] as const;

export const HERO_ARTWORK_ALT =
  "Arnold Böcklin's Island of the Dead: a boat carries a white figure across black water toward an island of cypresses.";
