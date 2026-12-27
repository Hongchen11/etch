import { code, heading, paragraph, table } from "@/content/documentation/model/blocks";
import type { DocumentationPage } from "@/content/documentation/model/types";

export const CODEX_PAGE: DocumentationPage = {
  slug: "codex",
  title: "Codex",
  lead: "Hooks record the session and an MCP server lets Codex search it.",
  blocks: [
    heading("Connect"),
    code("etch init --agent codex"),
    paragraph("Then run `/hooks` in Codex and approve the Etch hooks."),
    heading("What changes"),
    table([
      ["~/.codex/hooks.json", "Hooks for session start and end, prompts, tool calls and stop."],
      ["~/.codex/config.toml", "The Etch MCP server."],
    ]),
    paragraph("`CODEX_HOME` is respected when it is set."),
  ],
};
