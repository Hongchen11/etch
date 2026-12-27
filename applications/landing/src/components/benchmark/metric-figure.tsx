import type { ReactNode } from "react";

import { BarChart } from "@/components/benchmark/bar-chart";
import { Reveal } from "@/components/motion/reveal";
import { MEASUREMENT, type Metric } from "@/benchmark/summary";

type MetricFigureProperties = {
  metric: Metric;
  isDetailed?: boolean;
  delayInSeconds?: number;
};

export function MetricFigure(properties: MetricFigureProperties): ReactNode {
  return (
    <Reveal delayInSeconds={properties.delayInSeconds}>
      <figure>
        <h3 className="mb-4 font-display text-xl leading-tight">{properties.metric.title}</h3>
        <BarChart metric={properties.metric} />
        {properties.isDetailed ? (
          <figcaption className="mt-4 text-xs leading-relaxed text-ash">
            {properties.metric.description} {MEASUREMENT.date}, {MEASUREMENT.machine}, {MEASUREMENT.shortVersions}.
          </figcaption>
        ) : null}
      </figure>
    </Reveal>
  );
}
