import type { CSSProperties, ReactNode } from "react";

import type { MemoryCard } from "@/content/flow";

type MemoryCardViewProperties = {
  card: MemoryCard;
  position: number;
};

const STAGGER_IN_SECONDS = 1.4;

export function MemoryCardView(properties: MemoryCardViewProperties): ReactNode {
  const style: CSSProperties = { animationDelay: `${properties.position * STAGGER_IN_SECONDS}s` };

  return (
    <li className="settle flex flex-col justify-center rounded-xl bg-surface px-4 py-2" style={style}>
      <p className="flex items-center gap-1.5 font-display text-base leading-tight">
        <span aria-hidden="true" className="size-1 rounded-full bg-blood" />
        {properties.card.kind}
      </p>
      <p className="mt-1 text-[11px] leading-snug text-ash sm:text-xs">{properties.card.text}</p>
    </li>
  );
}
