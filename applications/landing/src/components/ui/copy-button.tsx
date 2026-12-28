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
      <span aria-live="polite" className={status === "Could not copy" ? "text-xs text-ash" : "sr-only"}>
        {status}
      </span>
      <button
        type="button"
        onClick={copyText}
        aria-label={status === "Copied" ? "Copied" : "Copy command"}
        className="relative grid size-8 cursor-pointer place-items-center rounded-full text-ash hover:bg-bone/5 hover:text-bone active:scale-85"
      >
        {status === "Copied" ? (
          <span className="pop grid place-items-center text-bone">
            <span aria-hidden="true" className="ripple absolute inset-0 rounded-full border border-blood opacity-0" />
            <CheckIcon />
          </span>
        ) : (
          <CopyIcon />
        )}
      </button>
    </span>
  );
}
