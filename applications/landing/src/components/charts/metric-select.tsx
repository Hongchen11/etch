import type { ReactNode } from "react";

type MetricSelectProperties = {
  label: string;
  options: string[];
  selectedPosition: number;
  onSelect: (position: number) => void;
};

export function MetricSelect(properties: MetricSelectProperties): ReactNode {
  return (
    <select
      aria-label={properties.label}
      value={properties.selectedPosition}
      onChange={(event) => properties.onSelect(Number(event.target.value))}
      className="min-h-11 w-full max-w-md cursor-pointer rounded-md border border-bone/15 bg-night px-3 text-sm"
    >
      {properties.options.map((option, position) => (
        <option key={option} value={position}>
          {option}
        </option>
      ))}
    </select>
  );
}
