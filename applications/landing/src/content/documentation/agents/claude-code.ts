import { code, heading, paragraph, table } from "@/content/documentation/model/blocks";
import type { DocumentationPage } from "@/content/documentation/model/types";

export const CLAUDE_CODE_PAGE: DocumentationPage = {
  slug: "claude-code",
  title: "Claude Code",
  lead: "Hooks record the session and an MCP server lets Claude search it.",
  blocks: [
    heading("Connect"),
    code("etch init --agent claude-code"),
    paragraph("Then start a new session."),
    heading("What changes"),
    table([
      ["~/.claude/settings.json", "Hooks for session start and end, prompts, tool calls and stop."],
      ["~/.claude.json", "The Etch MCP server."],
    ]),
    paragraph("The first change of a file saves `<file>.etch-backup` beside it. Running `init` twice changes nothing."),
    heading("One project only"),
    paragraph("`--project` writes `.claude/settings.json` and `.mcp.json` in the project instead."),
    code("etch init --agent claude-code --project"),
  ],
};
