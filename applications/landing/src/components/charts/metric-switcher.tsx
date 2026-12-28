"use client";

import { useState, type ReactNode } from "react";

import { MetricSelect } from "@/components/charts/metric-select";
import { RankedBars } from "@/components/charts/ranked-bars";
import { SegmentedControl } from "@/components/charts/segmented-control";
import type { MeasuredBar } from "@/benchmark/summary";

export type SwitchableChart = {
  tab: string;
  title: string;
  description: string;
  bars: MeasuredBar[];
  isHigherBetter: boolean;
};

type MetricSwitcherProperties = {
  label: string;
  charts: SwitchableChart[];
};

const MOST_BUTTONS = 5;

export function MetricSwitcher(properties: MetricSwitcherProperties): ReactNode {
  const [selectedPosition, setSelectedPosition] = useState(0);
  const chart = properties.charts[selectedPosition];
  const Picker = properties.charts.length > MOST_BUTTONS ? MetricSelect : SegmentedControl;

  return (
    <div>
      <Picker label={properties.label} options={properties.charts.map((candidate) => candidate.tab)} selectedPosition={selectedPosition} onSelect={setSelectedPosition} />
      <figure key={chart.title} className="mt-5">
        <figcaption className="mb-3 text-xs leading-relaxed text-ash">
          {chart.description} {chart.isHigherBetter ? "Higher is better." : "Shorter is better."}
        </figcaption>
        <RankedBars bars={chart.bars} isHigherBetter={chart.isHigherBetter} />
      </figure>
    </div>
  );
}
