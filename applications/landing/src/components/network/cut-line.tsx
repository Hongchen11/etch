import type { ReactNode } from "react";

import { NETWORK_OUTSIDE_LABEL } from "@/content/network";

export function CutLine(): ReactNode {
  return (
    <div className="flex flex-col items-center md:flex-row">
      <span aria-hidden="true" className="h-6 w-px bg-line md:h-px md:w-8" />
      <span aria-hidden="true" className="cut py-1 text-base leading-none text-blood md:px-1">
        ✕
      </span>
      <span aria-hidden="true" className="h-6 w-px border-l border-dashed border-bone/20 md:h-px md:w-8 md:border-t md:border-l-0" />
      <p className="rounded-lg bg-surface px-3 py-2 text-xs text-ash line-through decoration-blood">{NETWORK_OUTSIDE_LABEL}</p>
    </div>
  );
}
