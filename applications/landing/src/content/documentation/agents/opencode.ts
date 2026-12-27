import { code, heading, paragraph, table } from "@/content/documentation/model/blocks";
import type { DocumentationPage } from "@/content/documentation/model/types";

export const OPENCODE_PAGE: DocumentationPage = {
  slug: "opencode",
  title: "opencode",
  lead: "A small plugin records the session and an MCP server lets opencode search it.",
  blocks: [
    heading("Connect"),
    code("etch init --agent opencode"),
    paragraph("Then start a new session."),
    heading("What changes"),
    table([
      ["~/.config/opencode/plugins/etch.ts", "The plugin that runs the hooks."],
      ["~/.config/opencode/opencode.json", "The Etch MCP server. An existing `opencode.jsonc` is used instead."],
    ]),
  ],
};
