import type { SwitchableChart } from "@/components/charts/metric-switcher";
import { listMeasuredBars, type Metric } from "@/benchmark/summary";
import { LOWER_IS_BETTER_RECALL } from "@/content/benchmark";

export function toSpeedCharts(metrics: Metric[]): SwitchableChart[] {
  return metrics.map((metric) => ({ tab: metric.title, title: metric.title, description: metric.description, bars: listMeasuredBars(metric.id), isHigherBetter: false }));
}

export function toRecallCharts(metrics: Metric[]): SwitchableChart[] {
  return metrics.map((metric) => ({
    tab: metric.title,
    title: metric.title,
    description: metric.description,
    bars: listMeasuredBars(metric.id),
    isHigherBetter: !LOWER_IS_BETTER_RECALL.includes(metric.id),
  }));
}
