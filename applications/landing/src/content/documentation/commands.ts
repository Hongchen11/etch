import type { DocumentationSection } from "@/content/documentation/types";

export const COMMANDS_SECTION: DocumentationSection = {
  id: "commands",
  title: "Commands",
  blocks: [
    {
      commands: [
        { command: "etch init", note: "Wire your agents. --remove takes it back out." },
        { command: "etch hook <event>", note: "Run by your agent. Never blocks it." },
        { command: "etch search <query>", note: "Search the memories." },
        { command: "etch save", note: "Save a decision." },
        { command: "etch list", note: "List memories. Filter with --project or --kind." },
        { command: "etch show <id>", note: "Print one memory." },
        { command: "etch forget <id>", note: "Delete one, or a session with --session <id>." },
        { command: "etch mcp", note: "Serve the three MCP tools over stdio." },
        { command: "etch doctor", note: "Check the installation." },
        { command: "etch import claude-mem", note: "Bring your claude-mem history." },
        { command: "etch import engram", note: "Bring your engram memories." },
        { command: "etch uninstall", note: "Remove Etch from your agents." },
      ],
    },
  ],
};
