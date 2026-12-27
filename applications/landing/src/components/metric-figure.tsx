import type { ReactNode } from "react";

import { BarChart } from "@/components/bar-chart";
import { MEASUREMENT, type Metric } from "@/benchmark/summary";

type MetricFigureProperties = {
  metric: Metric;
};

export function MetricFigure(properties: MetricFigureProperties): ReactNode {
  return (
    <figure className="flex flex-col border-t border-bone/20 pt-5">
      <h3 className="mb-6 font-display text-xl font-semibold">{properties.metric.title}</h3>
      <BarChart metric={properties.metric} />
      <figcaption className="mt-5 text-sm leading-relaxed text-ash">
        {properties.metric.description} {MEASUREMENT.date}, {MEASUREMENT.machine}, {MEASUREMENT.shortVersions}.
      </figcaption>
    </figure>
  );
}
