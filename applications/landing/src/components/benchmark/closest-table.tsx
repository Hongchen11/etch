import type { ReactNode } from "react";

import { findBar, formatBarText } from "@/benchmark/summary";
import { HOME_MEASURES, TABLE_TOOLS } from "@/content/measures";

export function ClosestTable(): ReactNode {
  return (
    <table className="w-full table-fixed border-collapse text-left text-[10.5px] leading-snug sm:text-sm">
      <caption className="sr-only">Etch next to three other tools</caption>
      <thead>
        <tr className="align-bottom">
          <th scope="col" className="w-[28%] pb-4">
            <span className="sr-only">Measure</span>
          </th>
          {TABLE_TOOLS.map((tool) => (
            <th key={tool} scope="col" className="px-0.5 pb-4 font-medium break-words sm:px-3">
              {tool}
            </th>
          ))}
        </tr>
      </thead>
      <tbody>
        {HOME_MEASURES.map((measure) => (
          <tr key={measure.metricId} className="border-t border-line transition-colors hover:bg-bone/5">
            <th scope="row" className="py-4 pr-2 font-normal text-ash">
              {measure.label}
            </th>
            {TABLE_TOOLS.map((tool, position) => (
              <td key={tool} className={`px-0.5 py-4 whitespace-nowrap tabular-nums sm:px-3 ${position === 0 ? "text-bone" : "text-ash"}`}>
                {formatBarText(findBar(measure.metricId, tool).text)}
              </td>
            ))}
          </tr>
        ))}
      </tbody>
    </table>
  );
}
