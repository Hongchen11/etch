import { readBarText } from "@/benchmark/summary";

export const HOW_TITLE = "How it works";

export const HOW_STEPS = [
  { title: "Listen", body: "Every prompt, tool call and session end lands in one SQLite file." },
  { title: "Forget", body: "Plain rules keep goals, fixes and corrections. No model is called." },
  { title: "Recall", body: `The next session starts with them. Search costs ${readBarText("toolTokens", "Etch")} tokens of tools.` },
] as const;
