import type { DocumentationSection } from "@/content/documentation/types";

export const COMMANDS_SECTION: DocumentationSection = {
  id: "commands",
  title: "Commands",
  blocks: [
    {
      text: "--database picks the database file and --project the project folder.",
      commands: [
        { command: "etch init", note: "Wire your agents. --yes skips the question, --remove takes it back out." },
        { command: "etch hook <event>", note: "Run by your agent to record one event." },
        { command: "etch search <query>", note: "Find memories of this project. --limit sets how many." },
        { command: "etch save <title> <body>", note: "Store a memory. Takes --kind and --replaces." },
        { command: "etch context", note: "Print what a new session is told." },
        { command: "etch list", note: "List memories of this project. Filter with --kind." },
        { command: "etch show <id>", note: "Print one memory." },
        { command: "etch forget <id>", note: "Delete one, or a session with --session <id>." },
        { command: "etch vacuum", note: "Shrink the database file." },
        { command: "etch mcp", note: "Serve the three MCP tools over stdio." },
        { command: "etch doctor", note: "Check that memory is working." },
        { command: "etch import claude-mem", note: "Bring your claude-mem history." },
        { command: "etch import engram", note: "Bring your engram memories." },
        { command: "etch uninstall", note: "Remove Etch from every agent. --delete-memories also erases them." },
        { command: "etch --version", note: "Print the version." },
      ],
    },
  ],
};
