import type { ReactNode } from "react";

import { BarRow } from "@/components/benchmark/bar-row";
import type { Metric } from "@/benchmark/summary";

type BarChartProperties = {
  metric: Metric;
};

export function BarChart(properties: BarChartProperties): ReactNode {
  const largest = properties.metric.scale ?? Math.max(...properties.metric.bars.map((bar) => bar.value ?? 0));

  return (
    <ul className="space-y-3.5">
      {properties.metric.bars.map((bar) => (
        <BarRow key={bar.label} bar={bar} largest={largest} />
      ))}
    </ul>
  );
}
