import type { ReactNode } from "react";

import { BarChart } from "@/components/bar-chart";
import { ComparisonTable } from "@/components/comparison-table";
import { MeasurementNote } from "@/components/measurement-note";
import { findMetric, readBarText } from "@/benchmark/summary";

export function LatencySection(): ReactNode {
  return (
    <section aria-labelledby="latency-title" className="mx-auto max-w-6xl px-5 py-20 sm:px-8">
      <h2 id="latency-title" className="font-display text-4xl font-semibold tracking-tight sm:text-5xl">
        Measured against claude-mem and engram.
      </h2>

      <div className="mt-12 grid gap-12 lg:grid-cols-[auto_1fr] lg:gap-20">
        <p className="font-display leading-none font-semibold text-blood">
          <span className="block text-8xl tracking-tighter whitespace-nowrap sm:text-9xl">{readBarText("promptHook", "Etch")}</span>
          <span className="mt-4 block font-sans text-base font-normal text-ash">Etch hook, per prompt</span>
        </p>
        <div>
          <h3 className="mb-5 font-display text-xl font-semibold">{findMetric("promptHook").title}</h3>
          <BarChart metric={findMetric("promptHook")} />
        </div>
      </div>

      <ComparisonTable />
      <MeasurementNote />
    </section>
  );
}
