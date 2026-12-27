import { readBarText } from "@/benchmark/summary";

export type TerminalStep = {
  command: string;
  outcome: string;
  timing: string;
};

export const HOOK_TITLE = "Out of the way";

export const HOOK_LEAD = "Each hook writes one event to SQLite and exits.";

export const HOOK_CAPTION = "An illustration. Timings are benchmark medians.";

export const TERMINAL_STEPS: TerminalStep[] = [
  { command: "etch hook UserPromptSubmit", outcome: "prompt saved", timing: readBarText("promptHook", "Etch") },
  { command: "etch hook PostToolUse", outcome: "failed test saved", timing: readBarText("toolHook", "Etch") },
  { command: "etch hook PostToolUse", outcome: "file change saved", timing: readBarText("toolHook", "Etch") },
  { command: "etch hook Stop", outcome: "session distilled into memories", timing: "" },
];
