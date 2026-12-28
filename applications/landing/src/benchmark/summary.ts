import summary from "@benchmark/summary.json";

export type Bar = {
  label: string;
  value: number | null;
  text: string;
};

export type MeasuredBar = Bar & { value: number };

export type Metric = {
  id: string;
  title: string;
  description: string;
  bars: Bar[];
};

export const MEASUREMENT = summary.measurement;

export const DATASET = summary.dataset;

export const TOOL_METRICS: Metric[] = summary.metrics;

export const RECALL_METRICS: Metric[] = summary.recall;

export const MEASURED_TOOLS = summary.tools.filter((tool) => tool.measured);

export const UNMEASURED_TOOLS = summary.tools.filter((tool) => !tool.measured);

export const COMPARED_TOOLS = MEASURED_TOOLS.map((tool) => tool.label);

export const ETCH = "Etch";

const ETCH_WITHOUT_MODEL = "Etch without the model";

export function findMetric(id: string): Metric {
  const metric = [...TOOL_METRICS, ...RECALL_METRICS].find((candidate) => candidate.id === id);

  if (!metric) throw new Error(`benchmark summary has no metric ${id}`);

  return metric;
}

export function findBar(metricId: string, label: string): Bar {
  const bar = findMetric(metricId).bars.find((candidate) => candidate.label === label);

  if (!bar) throw new Error(`benchmark metric ${metricId} has no bar ${label}`);

  return bar;
}

export function readBarText(metricId: string, label: string): string {
  return findBar(metricId, label).text;
}

export function formatBarText(text: string): string {
  return /^\d{4,}$/.test(text) ? Number(text).toLocaleString("en-US") : text.replace(/^\d{4,}(?=\.)/, (whole) => Number(whole).toLocaleString("en-US"));
}

export function listMeasuredBars(metricId: string): MeasuredBar[] {
  return findMetric(metricId).bars.filter((bar): bar is MeasuredBar => bar.value !== null && bar.label !== ETCH_WITHOUT_MODEL);
}

export function listUnmeasuredLabels(metricId: string): string[] {
  return findMetric(metricId).bars.filter((bar) => bar.value === null).map((bar) => bar.label);
}
