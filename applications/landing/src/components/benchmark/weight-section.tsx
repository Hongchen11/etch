import type { ReactNode } from "react";

import { MetricSwitcher, type SwitchableChart } from "@/components/charts/metric-switcher";
import { Section } from "@/components/layout/section";
import { findMetric, listMeasuredBars } from "@/benchmark/summary";
import { WEIGHT_CHARTS, WEIGHT_TITLE } from "@/content/benchmark";

const CHARTS: SwitchableChart[] = WEIGHT_CHARTS.map((chart) => ({
  tab: chart.tab,
  title: findMetric(chart.metricId).title,
  description: findMetric(chart.metricId).description,
  bars: listMeasuredBars(chart.metricId),
  isHigherBetter: false,
}));

export function WeightSection(): ReactNode {
  return (
    <Section id="weight" title={WEIGHT_TITLE}>
      <MetricSwitcher label="Measure" charts={CHARTS} />
    </Section>
  );
}
