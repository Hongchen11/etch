import { code, heading, paragraph, table } from "@/content/documentation/model/blocks";
import type { DocumentationPage } from "@/content/documentation/model/types";

export const SETUP_COMMANDS_PAGE: DocumentationPage = {
  slug: "setup-commands",
  title: "Setup",
  lead: "Connect, check and remove.",
  blocks: [
    heading("init"),
    code("etch init"),
    paragraph("Finds your agents and asks which to connect. Without a terminal it connects all of them."),
    table([
      ["--agent <name>", "claude-code, codex, cursor, gemini, opencode, copilot, windsurf, zed or amp."],
      ["--yes", "Connect every agent found without asking."],
      ["--project", "Write the project's own files."],
      ["--remove", "Take the Etch entries back out."],
    ]),
    heading("doctor"),
    code("etch doctor"),
    paragraph("Shows the database, each agent and how to fix what is wrong."),
    heading("uninstall"),
    code("etch uninstall"),
    paragraph("See [Uninstall](/documentation/uninstall)."),
  ],
};
