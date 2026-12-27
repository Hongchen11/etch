import type { ReactNode } from "react";

const CARD_OFFSETS = [42, 66, 90];

export function RecallArt(): ReactNode {
  return (
    <svg viewBox="0 0 200 120" aria-hidden="true" className="mx-auto h-28 w-full max-w-56">
      <rect x="20" y="8" width="160" height="108" rx="8" className="fill-bone/3" />
      <circle cx="33" cy="19" r="3" className="fill-blood" />
      <rect x="44" y="16" width="56" height="6" rx="3" className="fill-bone/30" />
      {CARD_OFFSETS.map((offset, position) => (
        <g key={offset} className="recalled" style={{ animationDelay: `${position * 0.35}s` }}>
          <rect x="32" y={offset} width="136" height="18" rx="4" className="fill-bone/6" />
          <rect x="40" y={offset + 6} width="6" height="6" rx="1.5" className="fill-blood" />
          <rect x="52" y={offset + 6} width={92 - position * 18} height="6" rx="3" className="fill-bone/20" />
        </g>
      ))}
    </svg>
  );
}
