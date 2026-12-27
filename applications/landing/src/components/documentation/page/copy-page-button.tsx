"use client";

import type { ReactNode } from "react";

import { useCopy } from "@/components/ui/use-copy";

type CopyPageButtonProperties = {
  markdown: string;
};

export function CopyPageButton(properties: CopyPageButtonProperties): ReactNode {
  const { status, copyText } = useCopy(properties.markdown);

  return (
    <button type="button" onClick={copyText} className="cursor-pointer rounded-md bg-surface px-3 py-1.5 text-xs text-ash transition-colors hover:text-bone">
      <span aria-live="polite">{status || "Copy page"}</span>
    </button>
  );
}
