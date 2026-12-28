import { readBarText } from "@/benchmark/summary";

export const HOW_TITLE = "How it works";

export const HOW_STEPS = [
  { id: "listen", title: "Listen", body: "Events are appended to a small journal, one per session." },
  { id: "forget", title: "Forget", body: "Rules keep goals, fixes and preferences. SQLite holds only those." },
  { id: "recall", title: "Recall", body: `The next session starts with them, and the first prompt brings the ones that match. Search by words and meaning, English and Spanish. The tools cost ${readBarText("toolTokens", "Etch")} tokens.` },
] as const;

export type HowStepId = (typeof HOW_STEPS)[number]["id"];
