import { readBarText } from "@/benchmark/summary";

export type ChatTurn =
  | { speaker: "user"; text: string }
  | { speaker: "agent"; text: string }
  | { speaker: "tool"; action: "failed" | "passed" | "edited"; command: string; detail?: string; secret?: string };

export type KeptMemory = {
  kind: string;
  text: string;
  replacement?: string;
};

export const STORY_TITLE = "Correct your agent once.";

export const STORY_LEAD = "A sample session. The memories are what etch 0.1.0 really kept from it.";

export const STORY_STEPS = [
  { title: "Hooks record", body: "Every event of a session, as it happens." },
  { title: "Rules keep", body: "Only what the next session will need." },
  { title: "Agents recall", body: "Even a different agent starts knowing it." },
];

export const SESSION_CHAT: ChatTurn[] = [
  { speaker: "user", text: "Fix the invoice totals, one cent is off. We will use integer cents for money." },
  { speaker: "tool", action: "failed", command: "npm test", detail: "expected 10.01 to equal 10.00" },
  { speaker: "tool", action: "passed", command: "stripe invoices list --api-key", secret: "sk_live_51Hq…" },
  { speaker: "tool", action: "edited", command: "src/invoice.ts" },
  { speaker: "tool", action: "passed", command: "npm test" },
  { speaker: "user", text: "No, never round before tax." },
  { speaker: "agent", text: "The totals now round once, after tax. Tests pass." },
];

export const KEPT_MEMORIES: KeptMemory[] = [
  { kind: "Preference", text: "No, never round before tax." },
  { kind: "Fix", text: "npm test: expected 10.01 to equal 10.00" },
  { kind: "Goal", text: "Fix the invoice totals, one cent is off." },
  { kind: "Decision", text: "use integer cents for money", replacement: "use decimal.js instead of integer cents" },
];

export const INDEX_MEMORIES = [
  "No, never round before tax.",
  "use decimal.js instead of integer cents",
  "fix: npm test",
];

export const RECALL_CHAT: ChatTurn[] = [
  { speaker: "user", text: "Add a discount to the invoice." },
  { speaker: "agent", text: "I'll keep money in decimal.js and round once, after tax." },
];

export const PROMPT_HOOK_TIME = readBarText("promptHook", "Etch");

export const SESSION_START_TIME = readBarText("sessionStart", "Etch");

export const SESSION_START_TOKENS = readBarText("sessionStartTokens", "Etch");
