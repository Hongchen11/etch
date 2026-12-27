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
    <li className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-x-4 gap-y-1.5 sm:grid-cols-[7rem_minmax(0,1fr)_7.5rem]">
      <span className={`text-[13px] ${isHighlighted ? "text-bone" : "text-ash"}`}>{properties.bar.label}</span>
      <span aria-hidden="true" className="order-last col-span-2 h-2.5 overflow-clip rounded-full bg-bone/5 sm:order-none sm:col-span-1">
        {properties.bar.value ? (
          <m.span
            variants={growVariants}
            className={`block h-full min-w-1.5 origin-left rounded-full ${isHighlighted ? "bg-linear-to-r from-clot to-blood" : "bg-ash/45"}`}
            style={{ width: `${(properties.bar.value / properties.largest) * 100}%` }}
          />
        ) : null}
      </span>
      <span className={`text-right font-mono text-xs ${isHighlighted ? "text-bone" : "text-ash"}`}>
        <CountUp text={properties.bar.text} />
      </span>
    </li>
  );
}
