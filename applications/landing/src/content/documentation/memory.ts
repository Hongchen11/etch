import type { DocumentationSection } from "@/content/documentation/types";

export const MEMORY_SECTION: DocumentationSection = {
  id: "memory",
  title: "How memory works",
  blocks: [
    { heading: "Capture", text: "A hook appends each prompt, command, file change and answer to a small journal, one per session." },
    {
      heading: "Distill",
      text: "When the session stops, plain rules keep a goal, a fix (a command that failed and later passed) and your corrections. No model is called.",
    },
    { heading: "Store", text: "SQLite holds only the memories." },
    { heading: "Recall", text: "A new session starts with a short index. The agent can call etch_search, etch_save and etch_context." },
  ],
};
