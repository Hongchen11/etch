"use client";

import { useState, type ReactNode } from "react";

import { CheckIcon } from "@/components/ui/check-icon";
import { CopyIcon } from "@/components/ui/copy-icon";

type CopyButtonProperties = {
  text: string;
};

const FEEDBACK_IN_MILLISECONDS = 2000;

export function CopyButton(properties: CopyButtonProperties): ReactNode {
  const [status, setStatus] = useState("");

  async function copyText(): Promise<void> {
    try {
      await navigator.clipboard.writeText(properties.text);
      setStatus("Copied");
    } catch {
      setStatus("Select and copy");
    }

    setTimeout(() => setStatus(""), FEEDBACK_IN_MILLISECONDS);
  }

  return (
    <span className="flex shrink-0 items-center gap-2">
      <span aria-live="polite" className="text-xs text-ash">
        {status}
      </span>
      <button
        type="button"
        onClick={copyText}
        aria-label="Copy command"
        className="grid size-8 cursor-pointer place-items-center rounded-md text-ash transition-colors hover:bg-bone/5 hover:text-bone"
      >
        {status === "Copied" ? <CheckIcon /> : <CopyIcon />}
      </button>
    </span>
  );
}
