import type { ReactNode } from "react";

import { BarTrack } from "@/components/charts/bar-track";
import { ETCH, formatBarText, type MeasuredBar } from "@/benchmark/summary";

type RankedBarsProperties = {
  bars: MeasuredBar[];
  isHigherBetter?: boolean;
};

const GROW_IN_MILLISECONDS = 800;

export function RankedBars(properties: RankedBarsProperties): ReactNode {
  const direction = properties.isHigherBetter ? -1 : 1;
  const rankedBars = [...properties.bars].sort((first, second) => direction * (first.value - second.value));
  const largestValue = Math.max(...rankedBars.map((bar) => bar.value), 1);

  return (
    <ol className="space-y-1">
      {rankedBars.map((bar) => (
        <li key={bar.label} className={`grid grid-cols-[1fr_auto] items-center gap-x-4 gap-y-1 rounded-md py-1.5 text-xs sm:grid-cols-[11rem_1fr_6rem] ${bar.label === ETCH ? "text-bone" : "text-ash"}`}>
          <span>{bar.label}</span>
          <span className="order-last col-span-2 sm:order-none sm:col-span-1">
            <BarTrack share={bar.value / largestValue} isHighlighted={bar.label === ETCH} durationInMilliseconds={GROW_IN_MILLISECONDS} />
          </span>
          <span className="text-right font-mono tabular-nums">{formatBarText(bar.text)}</span>
        </li>
      ))}
    </ol>
  );
}
