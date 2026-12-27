export type FlowEvent = {
  label: string;
  isKept: boolean;
};

export type MemoryCard = {
  kind: string;
  text: string;
};

export const FLOW_TITLE = "Most of it fades";

export const FLOW_LEAD = "Hooks append to a journal. Rules keep what matters.";

export const FLOW_CAPTION = "An example session.";

export const FLOW_EVENTS: FlowEvent[] = [
  { label: "Prompt", isKept: true },
  { label: "Answer", isKept: true },
  { label: "Failed command", isKept: true },
  { label: "File change", isKept: true },
  { label: "Tool call", isKept: false },
  { label: "Correction", isKept: true },
];

export const MEMORY_CARDS: MemoryCard[] = [
  { kind: "Goal", text: "Round totals on the invoice" },
  { kind: "Fix", text: "Rounding test: apply tax first" },
  { kind: "Preference", text: "Never round before tax" },
];
