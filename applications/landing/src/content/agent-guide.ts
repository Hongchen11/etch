import { REPOSITORY_URL, SITE_URL } from "@/content/site";

export const AGENT_GUIDE = `# Etch

> A local memory for coding agents. Hooks record each session, rules keep what matters, and MCP tools search it. One binary, no daemon. Pre-alpha.

These are instructions for a coding agent installing Etch for its user.

## Before you start

- Supported: Linux x86_64, Linux arm64, macOS arm64. Not Windows.
- The npm package needs Node 18 or newer.
- Releases are published with the first version. Check with \`npm view etch-memory version\`. If it fails, there is nothing to install yet: tell the user and stop.

## Install and connect

\`\`\`sh
npx -y etch-memory init --yes
\`\`\`

This downloads the binary to \`~/.etch/bin/etch\` and the meaning model to \`~/.etch/model/meaning.bin\`, checks their SHA-256, and connects every supported agent it finds without asking questions. The optional session review stays off.

To connect one agent only, name it: \`npx -y etch-memory init --agent claude-code --yes\`. Names: claude-code, codex, cursor, gemini, opencode, copilot, windsurf, zed, amp.

Without Node:

\`\`\`sh
curl -fsSL https://raw.githubusercontent.com/francogalfre/etch/main/install.sh | sh
~/.etch/bin/etch init --yes
\`\`\`

The script also adds \`~/.etch/bin\` to the shell profile (set \`ETCH_NO_MODIFY_PATH=1\` to skip that). When a terminal is attached, the script runs \`etch init\` itself and asks which agents to connect.

## Verify

\`\`\`sh
npx -y etch-memory doctor
\`\`\`

or \`~/.etch/bin/etch doctor\`. It shows the database, each agent and how to fix what is wrong. Then ask the user to start a new agent session.

## What it changes

| Agent | Files |
| --- | --- |
| Claude Code | \`~/.claude/settings.json\`, \`~/.claude.json\` |
| Codex | \`~/.codex/hooks.json\`, \`~/.codex/config.toml\` |
| Cursor | \`~/.cursor/hooks.json\`, \`~/.cursor/mcp.json\` |
| Gemini CLI | \`~/.gemini/settings.json\` |
| opencode | \`~/.config/opencode/plugins/etch.ts\`, \`~/.config/opencode/opencode.json\` |
| GitHub Copilot | \`~/.copilot/mcp-config.json\` |
| Devin Desktop (Windsurf) | \`~/.config/devin/mcp_config.json\` |
| Zed | \`~/.config/zed/settings.json\` |
| Amp | \`~/.config/amp/settings.json\` |

The first change of a file saves \`<file>.etch-backup\` beside it. Running \`init\` twice changes nothing. Memories stay on this machine while the session review is off.

## Undo

\`\`\`sh
~/.etch/bin/etch uninstall --yes
\`\`\`

This removes Etch's own entries and keeps the memories. Add \`--delete-memories\` only if the user asks to erase them.

## More

- Documentation: ${SITE_URL}/documentation
- Everything in one file: ${SITE_URL}/llms-full.txt
- Source: ${REPOSITORY_URL}
`;
