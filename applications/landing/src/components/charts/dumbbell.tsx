import type { ReactNode } from "react";

import { formatBarText, type MeasuredBar } from "@/benchmark/summary";

type DumbbellProperties = {
  title: string;
  etch: MeasuredBar;
  best: MeasuredBar;
  bestNames: string;
  maximum: number;
  isHigherBetter: boolean;
};

export function Dumbbell(properties: DumbbellProperties): ReactNode {
  const etchShare = (properties.etch.value / properties.maximum) * 100;
  const bestShare = (properties.best.value / properties.maximum) * 100;

  return (
    <div className="border-t border-line py-5">
      <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
        <h3 className="text-sm">
          {properties.title}
          <span className="ml-2 text-xs text-ash">{properties.isHigherBetter ? "higher is better" : "lower is better"}</span>
        </h3>
        <p className="font-mono text-xs tabular-nums">
          <span className="text-blood-bright">Etch {formatBarText(properties.etch.text)}</span>
          <span className="ml-4">
            {properties.bestNames} {formatBarText(properties.best.text)}
          </span>
        </p>
      </div>
      <div aria-hidden="true" className="relative mx-1.5 mt-3 h-3">
        <span className="absolute inset-x-0 top-1/2 h-px bg-line" />
        <span className="absolute top-1/2 h-0.5 -translate-y-1/2 bg-bone/40" style={{ left: `${Math.min(etchShare, bestShare)}%`, width: `${Math.abs(etchShare - bestShare)}%` }} />
        <span className="absolute top-0 size-3 -translate-x-1/2 rounded-full border-2 border-bone bg-night" style={{ left: `${bestShare}%` }} />
        <span className="absolute top-0 size-3 -translate-x-1/2 rounded-full bg-blood" style={{ left: `${etchShare}%` }} />
      </div>
      <p aria-hidden="true" className="mt-1 flex justify-between font-mono text-[11px] text-ash">
        <span>0</span>
        <span>{properties.maximum === 100 ? "100%" : Number(properties.maximum.toFixed(1))}</span>
      </p>
    </div>
  );
}
