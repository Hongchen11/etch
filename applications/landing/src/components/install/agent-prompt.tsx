"use client";

import type { ReactNode } from "react";

import { CheckIcon } from "@/components/ui/check-icon";
import { CopyIcon } from "@/components/ui/copy-icon";
import { useCopy } from "@/components/ui/use-copy";
import { AGENT_PROMPT } from "@/content/site";

export function AgentPrompt(): ReactNode {
  const { status, copyText } = useCopy(AGENT_PROMPT);
  const label = status === "Copied" ? "Copied, paste it to your agent" : status || "Copy a prompt for your agent";

  return (
    <button type="button" onClick={copyText} className="inline-flex min-h-12 cursor-pointer items-center gap-3 rounded-full bg-bone px-6 text-[13px] font-medium text-night hover:bg-white">
      <span key={label} aria-live="polite" className="swap">
        {label}
      </span>
      {status === "Copied" ? <CheckIcon /> : <CopyIcon />}
    </button>
  );
}
