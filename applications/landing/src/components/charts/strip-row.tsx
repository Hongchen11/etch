"use client";

import { useState, type ReactNode } from "react";

import { useReveal } from "@/components/motion/use-reveal";
import { ETCH, formatBarText, listMeasuredBars, type MeasuredBar } from "@/benchmark/summary";
import type { Measure } from "@/content/measures";

type StripRowProperties = {
  measure: Measure;
};

type Dot = {
  value: number;
  text: string;
  names: string[];
};

function groupByValue(bars: MeasuredBar[]): Dot[] {
  const dots = new Map<number, Dot>();

  for (const bar of bars) {
    const dot = dots.get(bar.value) ?? { value: bar.value, text: formatBarText(bar.text), names: [] };
    dot.names.push(bar.label);
    dots.set(bar.value, dot);
  }

  return [...dots.values()].sort((first, second) => first.value - second.value);
}

function nameLeaders(names: string[]): string {
  return names.length > 2 ? `${names.length} tools` : names.join(" and ");
}

export function StripRow(properties: StripRowProperties): ReactNode {
  const [activeValue, setActiveValue] = useState<number | null>(null);
  const { elementReference, isRevealed } = useReveal<HTMLLIElement>();
  const { measure } = properties;
  const bars = listMeasuredBars(measure.metricId);
  const dots = groupByValue(bars);
  const etch = bars.find((bar) => bar.label === ETCH);
  const others = bars.filter((bar) => bar.label !== ETCH);

  if (!etch || others.length === 0) return null;

  const bestValue = (measure.isHigherBetter ? Math.max : Math.min)(...others.map((bar) => bar.value));
  const best = others.filter((bar) => bar.value === bestValue);
  const isBehind = measure.isHigherBetter ? etch.value < bestValue : etch.value > bestValue;
  const maximum = measure.maximum ?? Math.max(...bars.map((bar) => bar.value));
  const shareOf = (value: number) => (maximum === 0 ? 0 : (value / maximum) * 100);

  return (
    <li ref={elementReference} data-reveal={isRevealed ? "shown" : "waiting"} className="border-t border-line">
      <div className="morph grid gap-x-10 gap-y-3 py-7 md:grid-cols-[14rem_1fr]">
      <div>
        <h3 className="text-[15px]">{measure.label}</h3>
        <p className="mt-1 text-xs text-ash">
          {measure.isHigherBetter ? "Higher" : "Lower"} is better
          {isBehind ? <span className="ml-2 rounded-full border border-bone/20 px-2 py-0.5 text-bone">Etch is behind</span> : null}
        </p>
      </div>
      <div className="min-w-0">
        <p className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1 text-xs tabular-nums">
          <span className="text-base text-blood-bright">Etch {formatBarText(etch.text)}</span>
          <span className="text-ash">
            {isBehind ? "Best" : "Next best"}: {nameLeaders(best.map((bar) => bar.label))} {formatBarText(best[0].text)}
          </span>
        </p>
        <div className="relative mx-2 mt-2 h-8" onPointerLeave={() => setActiveValue(null)}>
          <span aria-hidden="true" className="absolute inset-x-0 top-1/2 h-px bg-line" />
          <span aria-hidden="true" className="absolute top-1/2 h-px bg-bone/40" style={{ left: `${shareOf(Math.min(etch.value, bestValue))}%`, width: `${Math.abs(shareOf(etch.value) - shareOf(bestValue))}%` }} />
          {dots.map((dot) => {
            const isEtch = dot.value === etch.value;

            return (
              <button
                key={dot.value}
                type="button"
                aria-label={`${dot.names.join(", ")}: ${dot.text}`}
                onPointerEnter={() => setActiveValue(dot.value)}
                onFocus={() => setActiveValue(dot.value)}
                onBlur={() => setActiveValue(null)}
                onClick={() => setActiveValue(dot.value)}
                className={`group absolute top-1/2 grid size-6 -translate-1/2 cursor-pointer place-items-center rounded-full ${isEtch ? "z-10" : ""}`}
                style={{ left: `${shareOf(dot.value)}%` }}
              >
                <span className={`rounded-full transition-[scale] duration-200 group-hover:scale-150 group-focus-visible:scale-150 ${isEtch ? "size-3.5 bg-blood" : "size-2.5 border border-bone/70 bg-night"}`} />
              </button>
            );
          })}
          {dots
            .filter((dot) => dot.value === activeValue)
            .map((dot) => (
              <p
                key={dot.value}
                aria-hidden="true"
                className="swap pointer-events-none absolute bottom-full z-20 mb-1 w-max max-w-56 rounded-lg border border-bone/15 bg-surface px-3 py-2 text-xs shadow-xl shadow-black/50"
                style={{ left: `${shareOf(dot.value)}%`, translate: `${-shareOf(dot.value)}% 0` }}
              >
                <span className="block tabular-nums">{dot.text}</span>
                <span className="block text-ash">{dot.names.join(", ")}</span>
              </p>
            ))}
        </div>
      </div>
      </div>
    </li>
  );
}
