import type { CSSProperties, ReactNode } from "react";

import { BarTrack } from "@/components/charts/bar-track";
import { ETCH, formatBarText, type MeasuredBar } from "@/benchmark/summary";

type RaceRowsProperties = {
  bars: MeasuredBar[];
  unit: string;
  slowdown: number | null;
};

const GROW_IN_MILLISECONDS = 900;

export function RaceRows(properties: RaceRowsProperties): ReactNode {
  const largestValue = Math.max(...properties.bars.map((bar) => bar.value), 1);

  return (
    <ul className="space-y-1">
      {properties.bars.map((bar) => {
        const durationInMilliseconds = properties.slowdown ? bar.value * properties.slowdown : GROW_IN_MILLISECONDS;
        const appearance: CSSProperties = { animationDelay: `${durationInMilliseconds}ms` };

        return (
          <li key={bar.label} className={`grid grid-cols-[1fr_auto] items-center gap-x-3 sm:grid-cols-[11rem_1fr_7rem] ${bar.label === ETCH ? "text-bone" : "text-ash"}`}>
            <span>{bar.label}</span>
            <span className="order-last col-span-2 sm:order-none sm:col-span-1">
              <BarTrack share={bar.value / largestValue} isHighlighted={bar.label === ETCH} durationInMilliseconds={durationInMilliseconds} />
            </span>
            <span className="arrive text-right tabular-nums" style={appearance}>
              {formatBarText(bar.text)}
              {properties.unit}
            </span>
          </li>
        );
      })}
    </ul>
  );
}
