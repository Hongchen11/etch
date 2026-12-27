import type { CSSProperties, ReactNode } from "react";

import { Logo } from "@/components/ui/logo";

const RIPPLE_DELAYS_IN_SECONDS = [0, 2, 4];

export function BoundaryRings(): ReactNode {
  return (
    <div aria-hidden="true" className="relative grid aspect-square w-full max-w-80 place-items-center">
      <span className="absolute inset-0 rounded-full border border-bone/15" />
      {RIPPLE_DELAYS_IN_SECONDS.map((delay) => {
        const style: CSSProperties = { animationDelay: `${delay}s` };

        return <span key={delay} style={style} className="contained absolute inset-0 rounded-full border border-blood/60 opacity-0" />;
      })}
      <span className="grid size-20 place-items-center rounded-full bg-surface shadow-[0_0_80px_-10px] shadow-blood/50">
        <Logo sizeInPixels={34} />
      </span>
    </div>
  );
}
