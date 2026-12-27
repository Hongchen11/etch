import type { Metadata } from "next";
import type { ReactNode } from "react";

import { ComparisonTable } from "@/components/benchmark/comparison-table";
import { MetricFigure } from "@/components/benchmark/metric-figure";
import { Section } from "@/components/layout/section";
import { Entrance } from "@/components/motion/entrance";
import { TextLink } from "@/components/ui/text-link";
import { MEASUREMENT, RECALL_METRICS, TOOL_METRICS } from "@/benchmark/summary";
import { BENCHMARK_LEAD, BENCHMARK_LIMITS, RECALL_LEAD } from "@/content/benchmark";
import { REPOSITORY_URL } from "@/content/site";

export const metadata: Metadata = {
  title: "Benchmark",
  description: "Speed, weight, token cost and recall of Etch next to claude-mem and engram, one chart per metric.",
};

export default function BenchmarkPage(): ReactNode {
  return (
    <main>
      <Entrance className="space-y-3 px-6 pt-20 pb-16 text-xs leading-relaxed text-ash sm:px-16">
        <h1 className="font-display text-[42px] leading-none text-bone sm:text-[56px]">Benchmark</h1>
        <p>
          {MEASUREMENT.date}, {MEASUREMENT.machine}. {MEASUREMENT.note}
        </p>
        <ul>
          {MEASUREMENT.versions.map((entry) => (
            <li key={entry.tool}>
              {entry.tool}: {entry.version}
            </li>
          ))}
        </ul>
        <p>
          <TextLink href={`${REPOSITORY_URL}/tree/main/benchmark`}>Method and raw results</TextLink>. Hook timings for claude-mem and engram were taken by
          hand.
        </p>
      </Entrance>

      <Section id="comparison" title="Side by side">
        <ComparisonTable />
      </Section>

      <Section id="speed" title="Speed, weight and tokens" lead={BENCHMARK_LEAD}>
        <div className="grid gap-x-12 gap-y-12 sm:grid-cols-2">
          {TOOL_METRICS.map((metric) => (
            <MetricFigure key={metric.id} metric={metric} isDetailed />
          ))}
        </div>
      </Section>

      <Section id="recall" title="Recall and reading cost" lead={RECALL_LEAD}>
        <div className="grid gap-x-12 gap-y-12 sm:grid-cols-2">
          {RECALL_METRICS.map((metric) => (
            <MetricFigure key={metric.id} metric={metric} isDetailed />
          ))}
        </div>
        <ul className="mt-12 max-w-xl space-y-2 text-xs leading-relaxed text-ash">
          {BENCHMARK_LIMITS.map((limit) => (
            <li key={limit}>{limit}</li>
          ))}
        </ul>
      </Section>
    </main>
  );
}
