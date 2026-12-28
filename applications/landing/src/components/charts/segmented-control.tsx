import type { ReactNode } from "react";

type SegmentedControlProperties = {
  label: string;
  options: string[];
  selectedPosition: number;
  onSelect: (position: number) => void;
};

export function SegmentedControl(properties: SegmentedControlProperties): ReactNode {
  return (
    <div role="group" aria-label={properties.label} className="flex flex-wrap gap-1">
      {properties.options.map((option, position) => (
        <button
          key={option}
          type="button"
          aria-pressed={position === properties.selectedPosition}
          onClick={() => properties.onSelect(position)}
          className="min-h-9 cursor-pointer rounded-md px-2 text-xs sm:px-3 text-ash hover:text-bone aria-pressed:bg-bone/10 aria-pressed:text-bone"
        >
          {option}
        </button>
      ))}
    </div>
  );
}
