import type { ReactNode } from "react";

import { Pulse } from "@/components/agents/pulse";
import { AGENTS } from "@/content/agents";

const STARTS = AGENTS.map((agent, position) => ({ name: agent.name, percent: ((position + 0.5) / AGENTS.length) * 100 }));

export function Connectors(): ReactNode {
  return (
    <div aria-hidden="true" className="relative mt-3 h-24 overflow-x-clip sm:h-28">
      <svg viewBox="0 0 100 100" preserveAspectRatio="none" className="absolute inset-0 size-full">
        {STARTS.map((start) => (
          <path key={start.name} d={`M${start.percent} 0L50 100`} vectorEffect="non-scaling-stroke" className="stroke-bone/15" />
        ))}
      </svg>
      {STARTS.map((start, position) => (
        <Pulse key={start.name} startInPercent={start.percent} position={position} />
      ))}
    </div>
  );
}
