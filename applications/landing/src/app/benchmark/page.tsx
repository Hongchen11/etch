import type { Metadata } from "next";
import type { ReactNode } from "react";

import { FullTable } from "@/components/benchmark/full-table";
import { toRecallCharts, toSpeedCharts } from "@/components/benchmark/metric-charts";
import { MetricSwitcher } from "@/components/charts/metric-switcher";
import { Section } from "@/components/layout/section";
import { Entrance } from "@/components/motion/entrance";
import { TextLink } from "@/components/ui/text-link";
import { DATASET, MEASURED_TOOLS, MEASUREMENT, RECALL_METRICS, TOOL_METRICS, UNMEASURED_TOOLS } from "@/benchmark/summary";
import { BENCHMARK_LIMITS } from "@/content/benchmark";
import { REPOSITORY_URL } from "@/content/site";

export const metadata: Metadata = {
  title: "Benchmark",
  description: "Latency, memory, installed size, tokens and recall of Etch next to other memory tools.",
};

export default function BenchmarkPage(): ReactNode {
  return (
    <main>
      <Entrance className="space-y-3 px-5 pt-14 text-xs leading-relaxed text-ash sm:px-16 sm:pt-20">
        <h1 className="font-display text-[42px] leading-none text-bone sm:text-[56px]">Benchmark</h1>
        <p>
          {MEASUREMENT.date}, {MEASUREMENT.machine}. {MEASUREMENT.note}
        </p>
        <p>
          <TextLink href={`${REPOSITORY_URL}/tree/main/benchmark`}>Method and raw results</TextLink>
        </p>
      </Entrance>

      <Section id="speed" title="Speed, weight and tokens">
        <MetricSwitcher label="Speed, weight and tokens" charts={toSpeedCharts(TOOL_METRICS)} />
      </Section>

      <Section id="recall" title="Recall" lead={`${DATASET.sessions} synthetic sessions, ${DATASET.events} hook events, ${DATASET.questions} questions.`}>
        <MetricSwitcher label="Recall" charts={toRecallCharts(RECALL_METRICS)} />
      </Section>

      <Section id="losses" title="Where others beat Etch">
        <dl className="divide-y divide-line border-y border-line text-sm">
          {MEASURED_TOOLS.filter((tool) => tool.beatsEtch.length > 0).map((tool) => (
            <div key={tool.id} className="grid gap-1 py-4 sm:grid-cols-[12rem_1fr]">
              <dt>{tool.label}</dt>
              <dd className="space-y-1 text-ash">
                {tool.beatsEtch.map((line) => (
                  <p key={line}>{line}</p>
                ))}
              </dd>
            </div>
          ))}
        </dl>
        <ul className="mt-6 max-w-xl space-y-2 text-xs leading-relaxed text-ash">
          {BENCHMARK_LIMITS.map((limit) => (
            <li key={limit}>{limit}</li>
          ))}
        </ul>
      </Section>

      <Section id="table" title="Every number">
        <div className="space-y-12">
          <FullTable label="Speed, weight and tokens, every tool" metrics={TOOL_METRICS} />
          <FullTable label="Recall, every tool" metrics={RECALL_METRICS} />
        </div>
        <h3 className="mt-10 font-display text-xl">Not measured</h3>
        <ul className="mt-3 space-y-1 text-xs leading-relaxed text-ash">
          {UNMEASURED_TOOLS.map((tool) => (
            <li key={tool.id}>
              {tool.label}: {tool.reason}
            </li>
          ))}
        </ul>
        <h3 className="mt-10 font-display text-xl">Versions</h3>
        <ul className="mt-3 space-y-1 text-xs leading-relaxed text-ash">
          {MEASUREMENT.versions.map((entry) => (
            <li key={entry.tool}>
              {entry.tool}: {entry.version}
            </li>
          ))}
        </ul>
      </Section>
    </main>
  );
}
