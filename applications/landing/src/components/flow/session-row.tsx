import type { CSSProperties, ReactNode } from "react";

import { DROPPED_LABEL, type SessionLine } from "@/content/flow";

type SessionRowProperties = {
  line: SessionLine;
  position: number;
};

const STAGGER_IN_MILLISECONDS = 220;

export function SessionRow(properties: SessionRowProperties): ReactNode {
  const style: CSSProperties = { transitionDelay: `${properties.position * STAGGER_IN_MILLISECONDS}ms` };
  const isKept = properties.line.keptAs !== null;

  return (
    <li
      style={style}
      className={`grid grid-cols-[minmax(0,1fr)_auto] items-center gap-4 rounded-xl px-5 py-4 transition-all duration-1000 ease-out group-data-awaiting:translate-y-4 group-data-awaiting:opacity-0 sm:px-7 sm:py-5 ${isKept ? "bg-surface" : ""}`}
    >
      <div>
        <p className="text-xs text-ash">{properties.line.event}</p>
        <p className={`mt-1 text-[15px] leading-snug sm:text-lg ${isKept ? "text-bone" : "text-ash line-through decoration-bone/25"}`}>{properties.line.text}</p>
      </div>
      {isKept ? (
        <p className="flex items-center gap-2 font-display text-lg sm:text-2xl">
          <span aria-hidden="true" className="size-1.5 rounded-full bg-blood shadow-[0_0_12px_2px] shadow-blood/60" />
          {properties.line.keptAs}
        </p>
      ) : (
        <p className="text-xs text-ash">{DROPPED_LABEL}</p>
      )}
    </li>
  );
}
