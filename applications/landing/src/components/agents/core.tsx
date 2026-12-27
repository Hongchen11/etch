import type { ReactNode } from "react";

import { Logo } from "@/components/ui/logo";
import { AGENTS_CORE_LABEL } from "@/content/agents";

export function Core(): ReactNode {
  return (
    <div className="flex flex-col items-center gap-2">
      <span className="grid size-16 place-items-center rounded-2xl bg-surface shadow-[0_0_70px_-8px] shadow-blood/45">
        <Logo sizeInPixels={30} />
      </span>
      <span className="text-xs text-ash">{AGENTS_CORE_LABEL}</span>
    </div>
  );
}
