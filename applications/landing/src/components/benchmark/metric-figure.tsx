import type { ReactNode } from "react";

import { BarChart } from "@/components/benchmark/bar-chart";
import { Reveal } from "@/components/motion/reveal";
import type { Metric } from "@/benchmark/summary";

type MetricFigureProperties = {
  metric: Metric;
  isDetailed?: boolean;
  delayInSeconds?: number;
};

export function MetricFigure(properties: MetricFigureProperties): ReactNode {
  return (
    <Reveal delayInSeconds={properties.delayInSeconds}>
      <figure>
        <h3 className="font-display text-xl leading-tight">{properties.metric.title}</h3>
        {properties.isDetailed ? <figcaption className="mt-1.5 max-w-xl text-xs leading-relaxed text-ash">{properties.metric.description}</figcaption> : null}
        <div className="mt-5">
          <BarChart metric={properties.metric} />
        </div>
      </figure>
    </Reveal>
  );
}
