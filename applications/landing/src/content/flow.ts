export type SessionLine = {
  event: string;
  text: string;
  keptAs: string | null;
};

export const FLOW_TITLE = "Most of it fades";

export const FLOW_LEAD = "Hooks append to a journal. Rules keep what matters.";

export const DROPPED_LABEL = "Dropped";

export const SESSION_LINES: SessionLine[] = [
  { event: "Prompt", text: "Round the totals on the invoice", keptAs: "Goal" },
  { event: "Tool call", text: "Read src/invoice.ts", keptAs: null },
  { event: "Failed command", text: "Rounding test is off by one cent", keptAs: "Fix" },
  { event: "Tool call", text: "List the test folder", keptAs: null },
  { event: "Correction", text: "Never round before tax", keptAs: "Preference" },
  { event: "Tool call", text: "Check the git status", keptAs: null },
];
