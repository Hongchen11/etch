import { code, heading, paragraph } from "@/content/documentation/model/blocks";
import type { DocumentationPage } from "@/content/documentation/model/types";

export const PLUMBING_COMMANDS_PAGE: DocumentationPage = {
  slug: "hook-and-mcp",
  title: "Hook and MCP",
  lead: "Your agent runs these. You rarely will.",
  blocks: [
    heading("hook"),
    code("etch hook <event> --agent claude-code"),
    paragraph("Reads one event from standard input and records it. It always succeeds, so a broken memory never blocks the agent."),
    heading("mcp"),
    code("etch mcp"),
    paragraph("Serves `etch_search`, `etch_save` and `etch_context` over standard input and output, and tells the agent when to save."),
  ],
};
