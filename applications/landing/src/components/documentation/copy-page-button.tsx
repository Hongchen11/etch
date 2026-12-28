"use client";

import type { ReactNode } from "react";

import { useCopy } from "@/components/ui/use-copy";

type CopyPageButtonProperties = {
  markdown: string;
};

export function CopyPageButton(properties: CopyPageButtonProperties): ReactNode {
  const { status, copyText } = useCopy(properties.markdown);

  return (
    <button type="button" onClick={copyText} className="min-h-9 cursor-pointer self-end rounded-full border border-bone/15 px-4 text-xs text-ash hover:border-bone/40 hover:text-bone">
      <span key={status} aria-live="polite" className={status ? "swap inline-block" : "inline-block"}>{status || "Copy page"}</span>
    </button>
  );
}
