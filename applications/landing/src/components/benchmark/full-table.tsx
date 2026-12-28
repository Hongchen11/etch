import type { ReactNode } from "react";

import { COMPARED_TOOLS, findBar, formatBarText, type Metric } from "@/benchmark/summary";

type FullTableProperties = {
  label: string;
  metrics: Metric[];
};

const STICKY_CELL = "sticky left-0 bg-night";

export function FullTable(properties: FullTableProperties): ReactNode {
  return (
    <div role="region" aria-label={properties.label} tabIndex={0} className="overflow-x-auto">
      <table className="w-full min-w-[64rem] border-collapse text-left text-xs">
        <caption className="sr-only">{properties.label}</caption>
        <thead>
          <tr className="border-b border-line align-bottom">
            <th scope="col" className={`${STICKY_CELL} w-28 py-3 pr-3 sm:w-48`}>
              <span className="sr-only">Measure</span>
            </th>
            {COMPARED_TOOLS.map((tool) => (
              <th key={tool} scope="col" className="px-2 py-3 font-medium">
                {tool}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {properties.metrics.map((metric) => (
            <tr key={metric.id} className="border-b border-line align-top">
              <th scope="row" className={`${STICKY_CELL} py-3 pr-3 font-normal text-ash`}>
                {metric.title}
              </th>
              {COMPARED_TOOLS.map((tool, position) => (
                <td key={tool} className={`px-2 py-3 whitespace-nowrap tabular-nums ${position === 0 ? "text-bone" : "text-ash"}`}>
                  {formatBarText(findBar(metric.id, tool).text)}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
