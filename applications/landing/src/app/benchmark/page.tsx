import type { Metadata } from "next";
import type { ReactNode } from "react";

import { MetricFigure } from "@/components/metric-figure";
import { DATASET, MEASUREMENT, RECALL_METRICS, TOOL_METRICS } from "@/benchmark/summary";
import { REPOSITORY_URL } from "@/links";

export const metadata: Metadata = {
  title: "Benchmark",
  description: "Speed, weight, token cost and recall of Etch next to claude-mem and engram, one chart per metric.",
};

export default function BenchmarkPage(): ReactNode {
  return (
    <main className="mx-auto max-w-6xl px-5 pt-10 pb-24 sm:px-8">
      <h1 className="font-display text-5xl font-semibold tracking-tight sm:text-7xl">Benchmark</h1>
      <div className="mt-6 max-w-prose space-y-4 leading-relaxed text-ash">
        <p>
          Measured on {MEASUREMENT.date} on a {MEASUREMENT.machine}. {MEASUREMENT.note}
        </p>
        <ul>
          {MEASUREMENT.versions.map((entry) => (
            <li key={entry.tool}>
              {entry.tool}: {entry.version}
            </li>
          ))}
        </ul>
        <p>
          The method, the dataset and the raw results are in the{" "}
          <a href={`${REPOSITORY_URL}/tree/main/benchmark`} className="text-bone underline underline-offset-4">
            benchmark folder
          </a>
          . The hook timings for claude-mem and engram were taken by hand.
        </p>
      </div>

      <h2 className="mt-20 font-display text-3xl font-semibold">Speed, weight and token cost</h2>
      <p className="mt-2 text-ash">Shorter bars are better.</p>
      <div className="mt-10 grid gap-x-16 gap-y-14 md:grid-cols-2">
        {TOOL_METRICS.map((metric) => (
          <MetricFigure key={metric.id} metric={metric} />
        ))}
      </div>

      <h2 className="mt-24 font-display text-3xl font-semibold">Recall and reading cost</h2>
      <p className="mt-2 max-w-prose text-ash">
        {DATASET.sessions} synthetic sessions replayed as {DATASET.events} hook events, and {DATASET.questions} questions. Higher recall and fewer
        tokens are better. End to end recall of claude-mem and engram was not measured.
      </p>
      <div className="mt-10 grid gap-x-16 gap-y-14 md:grid-cols-2">
        {RECALL_METRICS.map((metric) => (
          <MetricFigure key={metric.id} metric={metric} />
        ))}
      </div>
    </main>
  );
}
