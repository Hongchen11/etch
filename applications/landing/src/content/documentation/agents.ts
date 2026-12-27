import type { DocumentationSection } from "@/content/documentation/types";

export const AGENTS_SECTION: DocumentationSection = {
  id: "agents",
  title: "Connect your agent",
  blocks: [
    { text: "etch init finds the installed agents and asks which to wire. It backs up each file, keeps what was there and can run twice safely." },
    {
      heading: "Claude Code",
      text: "Adds the hooks to ~/.claude/settings.json and the MCP server to ~/.claude.json. Use --project for the project's own files.",
      commands: [{ command: "etch init --agent claude-code" }],
    },
    { heading: "Codex", text: "Adds the hooks and the MCP server to the Codex configuration.", commands: [{ command: "etch init --agent codex" }] },
    { heading: "Cursor", text: "Adds the hooks and the MCP server to the Cursor settings.", commands: [{ command: "etch init --agent cursor" }] },
    { heading: "Gemini CLI", text: "Adds the hooks and the MCP server to the Gemini CLI settings.", commands: [{ command: "etch init --agent gemini" }] },
    { heading: "opencode", text: "Installs a small plugin and the MCP server.", commands: [{ command: "etch init --agent opencode" }] },
  ],
};
