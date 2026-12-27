import type { ReactNode } from "react";

import { MeasurementNote } from "@/components/benchmark/measurement-note";
import { MetricFigure } from "@/components/benchmark/metric-figure";
import { Section } from "@/components/layout/section";
import { findMetric } from "@/benchmark/summary";
import { BENCHMARK_LEAD, BENCHMARK_TITLE, HOME_METRIC_IDS } from "@/content/benchmark";

export function BenchmarkSection(): ReactNode {
  return (
    <Section id="benchmark" title={BENCHMARK_TITLE} lead={BENCHMARK_LEAD}>
      <div className="grid gap-x-12 gap-y-10 sm:grid-cols-2">
        {HOME_METRIC_IDS.map((id, position) => (
          <MetricFigure key={id} metric={findMetric(id)} delayInSeconds={(position % 2) * 0.1} />
        ))}
      </div>
      <MeasurementNote />
    </Section>
  );
}
