import type { CSSProperties, ReactNode } from "react";

type BarTrackProperties = {
  share: number;
  isHighlighted: boolean;
  durationInMilliseconds: number;
};

export function BarTrack(properties: BarTrackProperties): ReactNode {
  const style: CSSProperties = { width: `max(3px, ${properties.share * 100}%)`, animationDuration: `${properties.durationInMilliseconds}ms` };

  return (
    <span aria-hidden="true" className="block h-2 overflow-clip rounded-full bg-bone/5">
      <span className={`grow-bar block h-full rounded-full ${properties.isHighlighted ? "bg-blood" : "bg-bone/35"}`} style={style} />
    </span>
  );
}
