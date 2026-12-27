import { code, heading, paragraph, table } from "@/content/documentation/model/blocks";
import type { DocumentationPage } from "@/content/documentation/model/types";

export const GEMINI_PAGE: DocumentationPage = {
  slug: "gemini-cli",
  title: "Gemini CLI",
  lead: "Hooks record the session and an MCP server lets Gemini search it.",
  blocks: [
    heading("Connect"),
    code("etch init --agent gemini"),
    paragraph("Then start a new session."),
    heading("What changes"),
    table([["~/.gemini/settings.json", "The hooks and the Etch MCP server."]]),
  ],
};
