"use client";

import * as m from "motion/react-m";
import type { ReactNode } from "react";

import { lineVariants } from "@/components/motion/variants";
import type { TerminalStep } from "@/content/hook";

type TerminalLineProperties = {
  step: TerminalStep;
  position: number;
};

export function TerminalLine(properties: TerminalLineProperties): ReactNode {
  return (
    <m.li variants={lineVariants} custom={properties.position}>
      <p className="before:mr-2 before:text-blood before:content-['$']">{properties.step.command}</p>
      <p className="mt-1 flex flex-wrap justify-between gap-x-4 pl-4 text-ash">
        <span>{properties.step.outcome}</span>
        <span className="ml-auto text-bone">{properties.step.timing}</span>
      </p>
    </m.li>
  );
}
