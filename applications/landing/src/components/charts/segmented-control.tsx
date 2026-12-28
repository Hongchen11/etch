"use client";

import { useLayoutEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";

type SegmentedControlProperties = {
  label: string;
  options: string[];
  selectedPosition: number;
  onSelect: (position: number) => void;
};

export function SegmentedControl(properties: SegmentedControlProperties): ReactNode {
  const groupReference = useRef<HTMLDivElement>(null);
  const [pillStyle, setPillStyle] = useState<CSSProperties>({ opacity: 0 });

  useLayoutEffect(() => {
    const group = groupReference.current;

    if (!group) return;

    const movePill = () => {
      const button = group.querySelectorAll("button")[properties.selectedPosition];
      setPillStyle({ width: button.offsetWidth, translate: `${button.offsetLeft}px 0` });
    };
    const observer = new ResizeObserver(movePill);
    observer.observe(group);
    movePill();

    return () => observer.disconnect();
  }, [properties.selectedPosition]);

  return (
    <div ref={groupReference} role="group" aria-label={properties.label} className="relative inline-flex rounded-full border border-bone/10 p-1">
      <span aria-hidden="true" className="absolute top-1 bottom-1 left-0 rounded-full bg-bone transition-all duration-500 ease-[cubic-bezier(0.16,1,0.3,1)]" style={pillStyle} />
      {properties.options.map((option, position) => (
        <button
          key={option}
          type="button"
          aria-pressed={position === properties.selectedPosition}
          onClick={() => properties.onSelect(position)}
          className="relative min-h-10 cursor-pointer rounded-full px-4 text-[13px] text-ash hover:text-bone aria-pressed:text-night sm:px-6"
        >
          {option}
        </button>
      ))}
    </div>
  );
}
