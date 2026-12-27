"use client";

import type { ReactNode } from "react";

import { CheckIcon } from "@/components/ui/check-icon";
import { CopyIcon } from "@/components/ui/copy-icon";
import { useCopy } from "@/components/ui/use-copy";

type CopyButtonProperties = {
  text: string;
};

export function CopyButton(properties: CopyButtonProperties): ReactNode {
  const { status, copyText } = useCopy(properties.text);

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
