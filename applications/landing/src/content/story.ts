export type SessionEvent = {
  text: string;
  detail: string;
  isKept: boolean;
};

export const STORY_TITLE = "Correct your agent once.";

export const STORY_LEAD = "A sample session and what etch 0.1.0 really printed for it.";

export const STORY_STEPS = [
  { title: "Hooks record", body: "Every event of a session, as it happens." },
  { title: "Rules keep", body: "Only what the next session will need." },
  { title: "Agents recall", body: "The next session starts knowing it." },
];

export const SESSION_EVENTS: SessionEvent[] = [
  { text: "Fix the invoice totals, one cent is off", detail: "prompt", isKept: true },
  { text: "npm test", detail: "failed", isKept: true },
  { text: "src/invoice.ts", detail: "edited", isKept: false },
  { text: "npm test", detail: "passed", isKept: false },
  { text: "Never round before tax", detail: "correction", isKept: true },
];

export const KEPT_MEMORIES = [
  { id: "#3", kind: "preference", text: "Never round before tax" },
  { id: "#2", kind: "fix", text: "npm test: AssertionError: expected 10.01 to equal 10.00" },
  { id: "#1", kind: "goal", text: "Fix the invoice totals, one cent is off" },
];

export const INJECTED_LINES = [
  "Etch memory of this project, answer from it before searching code. etch_context {id} reads one, etch_search finds more.",
  "Preferences:",
  "#3 Never round before tax",
  "Recent work:",
  "#2 fix: npm test: AssertionError: expected 10.01 to equal 10.00",
  "#1 Fix the invoice totals, one cent is off",
];
