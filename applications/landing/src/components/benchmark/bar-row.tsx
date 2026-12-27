"use client";

import * as m from "motion/react-m";
import type { ReactNode } from "react";

import type { Bar } from "@/benchmark/summary";
import { CountUp } from "@/components/motion/count-up";
import { growVariants } from "@/components/motion/variants";

type BarRowProperties = {
  bar: Bar;
  largest: number;
};

export function BarRow(properties: BarRowProperties): ReactNode {
  const isHighlighted = properties.bar.label.startsWith("Etch") || properties.bar.label.startsWith("Rules");

  return (
    <li>
      <p className="flex flex-wrap justify-between gap-x-4 text-xs">
        <span className={isHighlighted ? "text-bone" : "text-ash"}>{properties.bar.label}</span>
        <span className="font-mono">
          <CountUp text={properties.bar.text} />
        </span>
      </p>
      <div aria-hidden="true" className="mt-1.5 h-1 bg-bone/5">
        {properties.bar.value ? (
          <m.div
            variants={growVariants}
            className={`h-full min-w-0.5 origin-left ${isHighlighted ? "bg-blood" : "bg-ash/50"}`}
            style={{ width: `${(properties.bar.value / properties.largest) * 100}%` }}
          />
        ) : null}
      </div>
    </li>
  );
}
