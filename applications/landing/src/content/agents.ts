import type { ComponentType } from "react";

import { ClaudeLogo } from "@/components/agents/logos/claude-logo";
import { CursorLogo } from "@/components/agents/logos/cursor-logo";
import { GeminiLogo } from "@/components/agents/logos/gemini-logo";
import { OpencodeLogo } from "@/components/agents/logos/opencode-logo";
import { OpenaiLogo } from "@/components/agents/logos/openai-logo";

export type Agent = {
  name: string;
  logo: ComponentType;
};

export const AGENTS_TITLE = "One memory, any agent";

export const AGENTS_CORE_LABEL = "one memory";

export const AGENTS: Agent[] = [
  { name: "Claude Code", logo: ClaudeLogo },
  { name: "Codex", logo: OpenaiLogo },
  { name: "Cursor", logo: CursorLogo },
  { name: "Gemini CLI", logo: GeminiLogo },
  { name: "opencode", logo: OpencodeLogo },
];
