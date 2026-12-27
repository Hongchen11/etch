import type { ReactNode } from "react";

const COLUMNS = 9;

const CELLS = Array.from({ length: 45 }, (_, position) => position);

const KEPT_CELLS = new Set([11, 23, 33]);

export function ForgetArt(): ReactNode {
  return (
    <svg viewBox="0 0 200 120" aria-hidden="true" className="mx-auto h-28 w-full max-w-56">
      {CELLS.map((cell) => (
        <rect
          key={cell}
          x={12 + (cell % COLUMNS) * 20}
          y={12 + Math.floor(cell / COLUMNS) * 20}
          width="14"
          height="14"
          rx="3"
          className={KEPT_CELLS.has(cell) ? "fill-blood" : "forgotten fill-bone/15"}
          style={{ animationDelay: `${(cell % 7) * 0.25}s` }}
        />
      ))}
    </svg>
  );
}
