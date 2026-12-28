import type { ReactNode } from "react";

import { StripRow } from "@/components/charts/strip-row";
import type { Measure } from "@/content/measures";

type StripChartProperties = {
  measures: Measure[];
};

export function StripChart(properties: StripChartProperties): ReactNode {
  return (
    <>
      <p className="mb-5 flex flex-wrap gap-x-5 gap-y-1 text-xs text-ash">
        <span className="flex items-center gap-2">
          <span aria-hidden="true" className="size-2.5 rounded-full bg-blood" /> Etch
        </span>
        <span className="flex items-center gap-2">
          <span aria-hidden="true" className="size-2.5 rounded-full border border-bone/70" /> Another tool, point at one for its name
        </span>
      </p>
      <ul>
        {properties.measures.map((measure, position) => (
          <StripRow key={measure.metricId} measure={measure} order={position * 2} />
        ))}
      </ul>
    </>
  );
}
