import type { ReactNode } from "react";

import type { Metric } from "@/benchmark/summary";

type BarChartProperties = {
  metric: Metric;
};

export function BarChart(properties: BarChartProperties): ReactNode {
  const largest = properties.metric.scale ?? Math.max(...properties.metric.bars.map((bar) => bar.value ?? 0));

  return (
    <ul className="space-y-4">
      {properties.metric.bars.map((bar) => {
        const isHighlighted = bar.label.startsWith("Etch") || bar.label.startsWith("Rules");

        return (
          <li key={bar.label}>
            <p className="flex flex-wrap justify-between gap-x-4 text-sm">
              <span className={isHighlighted ? "font-medium" : "text-ash"}>{bar.label}</span>
              <span className="font-mono">{bar.text}</span>
            </p>
            <div aria-hidden="true" className="mt-2 h-3 bg-bone/5">
              {bar.value ? <div className={`h-full min-w-0.5 ${isHighlighted ? "bg-blood" : "bg-ash/60"}`} style={{ width: `${(bar.value / largest) * 100}%` }} /> : null}
            </div>
          </li>
        );
      })}
    </ul>
  );
}
