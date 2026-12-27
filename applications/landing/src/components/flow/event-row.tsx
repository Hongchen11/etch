import type { CSSProperties, ReactNode } from "react";

import type { FlowEvent } from "@/content/flow";

type EventRowProperties = {
  event: FlowEvent;
  position: number;
};

const STAGGER_IN_SECONDS = 0.7;

export function EventRow(properties: EventRowProperties): ReactNode {
  const style: CSSProperties = { animationDelay: `${properties.position * STAGGER_IN_SECONDS}s` };

  return (
    <li className="flex items-center gap-2">
      <span className="w-28 shrink-0 rounded-md bg-surface px-2 py-1.5 text-[11px] text-ash sm:w-32 sm:text-xs">
        {properties.event.label}
      </span>
      <span aria-hidden="true" className="relative h-1.5 flex-1 overflow-x-clip">
        <span className={`absolute inset-x-0 top-0.5 h-px bg-linear-to-r ${properties.event.isKept ? "from-blood/0 to-blood/45" : "from-bone/15 to-transparent to-60%"}`} />
        <span className={`absolute inset-0 ${properties.event.isKept ? "travel" : "dissolving"}`} style={style}>
          <span className={`absolute top-0 left-0 size-1.5 rounded-full ${properties.event.isKept ? "bg-blood" : "bg-ash"}`} />
        </span>
      </span>
      <span className="sr-only">{properties.event.isKept ? "kept" : "dropped"}</span>
    </li>
  );
}
