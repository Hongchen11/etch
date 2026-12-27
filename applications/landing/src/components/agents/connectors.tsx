import type { CSSProperties, ReactNode } from "react";

import { AGENTS } from "@/content/agents";

const WIDTH = 1000;

const HEIGHT = 260;

const CURVES = AGENTS.map((agent, position) => {
  const start = ((position + 0.5) / AGENTS.length) * WIDTH;

  return { name: agent.name, path: `M${start} 0C${start} ${HEIGHT * 0.6} ${WIDTH / 2} ${HEIGHT * 0.4} ${WIDTH / 2} ${HEIGHT}` };
});

export function Connectors(): ReactNode {
  return (
    <svg viewBox={`0 0 ${WIDTH} ${HEIGHT}`} fill="none" aria-hidden="true" className="mt-3 h-auto w-full">
      {CURVES.map((curve, position) => {
        const style: CSSProperties = { animationDelay: `${position * 0.7}s` };

        return (
          <g key={curve.name}>
            <path d={curve.path} className="stroke-bone/20 stroke-[3] sm:stroke-[1.5]" />
            <path d={curve.path} pathLength="100" strokeLinecap="round" style={style} className="flowing stroke-blood stroke-[5] opacity-0 sm:stroke-[2.5]" />
          </g>
        );
      })}
    </svg>
  );
}
