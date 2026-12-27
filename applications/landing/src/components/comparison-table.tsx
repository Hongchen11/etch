import type { ReactNode } from "react";

import { COMPARED_TOOLS, readBarText, TOOL_METRICS } from "@/benchmark/summary";

const CAPTURE_ROW = {
  Etch: "Hooks record everything, rules keep what matters",
  engram: "Only what the agent decides to save",
  "claude-mem": "Hooks record everything, a second model reads it",
} as const;

export function ComparisonTable(): ReactNode {
  return (
    <div role="region" aria-label="Full comparison" tabIndex={0} className="mt-16 overflow-x-auto">
      <table className="w-full border-collapse text-left text-xs sm:text-sm">
        <thead>
          <tr className="border-b border-bone/30 font-display text-sm sm:text-lg">
            <th scope="col" className="py-3 pr-2 font-semibold">
              <span className="sr-only">Metric</span>
            </th>
            {COMPARED_TOOLS.map((tool) => (
              <th key={tool} scope="col" className="px-1.5 py-3 font-semibold sm:px-3">
                {tool}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          <tr className="border-b border-bone/10 align-top">
            <th scope="row" className="py-4 pr-2 font-normal text-ash">
              How memory is captured
            </th>
            {COMPARED_TOOLS.map((tool) => (
              <td key={tool} className="px-1.5 py-4 sm:px-3">
                {CAPTURE_ROW[tool]}
              </td>
            ))}
          </tr>
          {TOOL_METRICS.map((metric) => (
            <tr key={metric.id} className="border-b border-bone/10 align-top">
              <th scope="row" className="w-24 py-4 pr-2 font-normal text-ash sm:w-64">
                {metric.title}
              </th>
              {COMPARED_TOOLS.map((tool) => (
                <td key={tool} className="px-1.5 py-4 font-mono sm:px-3 sm:text-[13px]">
                  {readBarText(metric.id, tool)}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
