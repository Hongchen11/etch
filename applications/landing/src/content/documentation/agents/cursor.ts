import { code, heading, paragraph, table } from "@/content/documentation/model/blocks";
import type { DocumentationPage } from "@/content/documentation/model/types";

export const CURSOR_PAGE: DocumentationPage = {
  slug: "cursor",
  title: "Cursor",
  lead: "Hooks record the session and an MCP server lets Cursor search it.",
  blocks: [
    heading("Connect"),
    code("etch init --agent cursor"),
    paragraph("Then start a new session."),
    heading("What changes"),
    table([
      ["~/.cursor/hooks.json", "Hooks for the session, prompts, shell commands, file edits and answers."],
      ["~/.cursor/mcp.json", "The Etch MCP server."],
    ]),
  ],
};
