import type { ReactNode } from "react";

const LINE_WIDTHS = [118, 84, 140, 66, 104, 92];

export function ListenArt(): ReactNode {
  return (
    <svg viewBox="0 0 200 120" aria-hidden="true" className="mx-auto h-28 w-full max-w-56">
      {LINE_WIDTHS.map((width, position) => (
        <g key={width} className="append" style={{ animationDelay: `${position * 0.5}s` }}>
          <circle cx="20" cy={14 + position * 18} r="2.5" className="fill-blood" />
          <rect x="32" y={11 + position * 18} width={width} height="6" rx="3" className="fill-bone/20" />
        </g>
      ))}
    </svg>
  );
}
