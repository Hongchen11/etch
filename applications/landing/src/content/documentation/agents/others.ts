import { code, heading, paragraph, table } from "@/content/documentation/model/blocks";
import type { DocumentationPage } from "@/content/documentation/model/types";

export const OTHER_AGENTS_PAGE: DocumentationPage = {
  slug: "other-agents",
  title: "Copilot, Devin, Zed, Amp",
  lead: "Search and save through MCP. Nothing is captured automatically.",
  blocks: [
    heading("Connect"),
    code("etch init"),
    paragraph("These agents can search and save memories when they call the Etch tools. They record nothing by themselves."),
    heading("What changes"),
    table([
      ["GitHub Copilot", "`~/.copilot/mcp-config.json`, read by Copilot CLI and the Copilot agent of VS Code."],
      ["Devin Desktop (Windsurf)", "`~/.config/devin/mcp_config.json`."],
      ["Zed", "`~/.config/zed/settings.json`, under `context_servers`."],
      ["Amp", "`~/.config/amp/settings.json`, under `amp.mcpServers`."],
    ]),
    paragraph("Comments and formatting are kept. They are user settings only, `--project` skips them."),
  ],
};
