"use client";

import { useState, type ReactNode } from "react";

import { SegmentedControl } from "@/components/charts/segmented-control";
import { StripChart } from "@/components/charts/strip-chart";
import { MEASURE_GROUPS } from "@/content/measures";

export function MeasureGroups(): ReactNode {
  const [selectedPosition, setSelectedPosition] = useState(0);
  const [hasSwitched, setHasSwitched] = useState(false);
  const group = MEASURE_GROUPS[selectedPosition];

  function selectGroup(position: number): void {
    setHasSwitched(true);
    setSelectedPosition(position);
  }

  return (
    <div>
      <SegmentedControl label="Kind of measure" options={MEASURE_GROUPS.map((candidate) => candidate.name)} selectedPosition={selectedPosition} onSelect={selectGroup} />
      <div key={group.name} data-replay={hasSwitched ? "" : undefined} className="mt-10">
        <StripChart measures={group.measures} />
      </div>
    </div>
  );
}
