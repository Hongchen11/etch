import type { ReactNode } from "react";

import { Reveal } from "@/components/motion/reveal";
import { COMPARED_TOOLS, readBarText, TOOL_METRICS } from "@/benchmark/summary";
import { CAPTURE_ROW } from "@/content/benchmark";

const ROWS = [
  { title: "How memory is captured", cells: COMPARED_TOOLS.map((tool) => CAPTURE_ROW[tool]) },
  ...TOOL_METRICS.map((metric) => ({ title: metric.title, cells: COMPARED_TOOLS.map((tool) => readBarText(metric.id, tool)) })),
];

export function ComparisonTable(): ReactNode {
  return (
    <Reveal>
      <div role="region" aria-label="Full comparison" tabIndex={0} className="overflow-x-auto">
        <table className="w-full border-collapse text-left text-[11px] sm:text-xs">
          <thead>
            <tr className="border-b border-line font-display text-[13px]">
              <th scope="col" className="py-3 pr-2">
                <span className="sr-only">Metric</span>
              </th>
              {COMPARED_TOOLS.map((tool) => (
                <th key={tool} scope="col" className="px-1.5 py-3 font-semibold">
                  {tool}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {ROWS.map((row) => (
              <tr key={row.title} className="border-b border-line align-top">
                <th scope="row" className="w-24 py-3 pr-2 font-normal text-ash sm:w-52">
                  {row.title}
                </th>
                {row.cells.map((cell, position) => (
                  <td key={COMPARED_TOOLS[position]} className="px-1.5 py-3">
                    {cell}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </Reveal>
  );
}
