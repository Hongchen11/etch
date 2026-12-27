import summary from "@benchmark/summary.json";

export type Bar = {
  label: string;
  value: number | null;
  text: string;
};

export type Metric = {
  id: string;
  title: string;
  description: string;
  bars: Bar[];
  scale?: number;
};

export const MEASUREMENT = summary.measurement;

export const DATASET = summary.dataset;

export const TOOL_METRICS: Metric[] = summary.metrics;

export const RECALL_METRICS: Metric[] = summary.recall;

export const COMPARED_TOOLS = [...new Set(TOOL_METRICS.flatMap((metric) => metric.bars.map((bar) => bar.label)))];

export function findMetric(id: string): Metric {
  const metric = [...TOOL_METRICS, ...RECALL_METRICS].find((candidate) => candidate.id === id);

  if (!metric) throw new Error(`benchmark summary has no metric ${id}`);

  return metric;
}

export function readBarText(metricId: string, label: string): string {
  const bar = findMetric(metricId).bars.find((candidate) => candidate.label === label);

  if (!bar) throw new Error(`benchmark metric ${metricId} has no bar ${label}`);

  return bar.text;
}

export function findBarText(metricId: string, label: string): string | null {
  return findMetric(metricId).bars.find((candidate) => candidate.label === label)?.text ?? null;
}
