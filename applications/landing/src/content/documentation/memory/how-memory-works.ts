import { heading, paragraph, table } from "@/content/documentation/model/blocks";
import type { DocumentationPage } from "@/content/documentation/model/types";

export const HOW_MEMORY_WORKS_PAGE: DocumentationPage = {
  slug: "how-memory-works",
  title: "How memory works",
  lead: "Events are short lived. Memories are kept.",
  blocks: [
    heading("Capture"),
    paragraph("Each hook appends one line to a journal, one file per session. It never blocks the agent."),
    heading("Distill"),
    paragraph("When the session stops, plain rules turn the journal into memories. With the session review off, no model is called."),
    table([
      ["goal", "What you asked for, the final answer and the files changed."],
      ["fix", "A command that failed and later passed, with the files edited in between."],
      ["preference", "A correction you typed."],
      ["decision", "Saved on purpose by you or the agent, or stated by you and not saved."],
    ]),
    heading("Change"),
    paragraph("A decision replaces an older one when it is saved with the same title or names what it replaces. The old one stays as history in `etch show`. When Etch is not sure, it keeps both."),
    heading("Store"),
    paragraph("Memories go into one SQLite file. Journals are deleted after 7 days."),
    heading("Recall"),
    paragraph("A new session starts with a short index of the project. The agent can call `etch_search`, `etch_save` and `etch_context`."),
  ],
};
