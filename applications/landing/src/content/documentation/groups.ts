import { CLAUDE_CODE_PAGE } from "@/content/documentation/agents/claude-code";
import { CODEX_PAGE } from "@/content/documentation/agents/codex";
import { CURSOR_PAGE } from "@/content/documentation/agents/cursor";
import { GEMINI_PAGE } from "@/content/documentation/agents/gemini";
import { OPENCODE_PAGE } from "@/content/documentation/agents/opencode";
import { OTHER_AGENTS_PAGE } from "@/content/documentation/agents/others";
import { MEMORY_COMMANDS_PAGE } from "@/content/documentation/commands/memories";
import { PLUMBING_COMMANDS_PAGE } from "@/content/documentation/commands/plumbing";
import { SETUP_COMMANDS_PAGE } from "@/content/documentation/commands/setup";
import { INSTALL_PAGE } from "@/content/documentation/getting-started/install";
import { INTRODUCTION_PAGE } from "@/content/documentation/getting-started/introduction";
import { CONFIGURATION_PAGE } from "@/content/documentation/help/configuration";
import { TROUBLESHOOTING_PAGE } from "@/content/documentation/help/troubleshooting";
import { UNINSTALL_PAGE } from "@/content/documentation/help/uninstall";
import { HOW_MEMORY_WORKS_PAGE } from "@/content/documentation/memory/how-memory-works";
import { IMPORT_PAGE } from "@/content/documentation/memory/import";
import { PRIVACY_PAGE } from "@/content/documentation/memory/privacy";
import type { DocumentationGroup } from "@/content/documentation/model/types";

export const DOCUMENTATION_GROUPS: DocumentationGroup[] = [
  { title: "Getting started", pages: [INTRODUCTION_PAGE, INSTALL_PAGE] },
  { title: "Agents", pages: [CLAUDE_CODE_PAGE, CODEX_PAGE, CURSOR_PAGE, GEMINI_PAGE, OPENCODE_PAGE, OTHER_AGENTS_PAGE] },
  { title: "Memory", pages: [HOW_MEMORY_WORKS_PAGE, PRIVACY_PAGE, IMPORT_PAGE] },
  { title: "Commands", pages: [SETUP_COMMANDS_PAGE, MEMORY_COMMANDS_PAGE, PLUMBING_COMMANDS_PAGE] },
  { title: "Configuration", pages: [CONFIGURATION_PAGE] },
  { title: "Help", pages: [TROUBLESHOOTING_PAGE, UNINSTALL_PAGE] },
];

export const DOCUMENTATION_PAGES = DOCUMENTATION_GROUPS.flatMap((group) => group.pages);
