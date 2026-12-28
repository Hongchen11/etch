"use client";

import type { ReactNode } from "react";

import { orderStyle } from "@/components/motion/morph-text";
import { useReveal } from "@/components/motion/use-reveal";

type StoryStepProperties = {
  title: string;
  body: string;
  order: number;
  header: ReactNode;
  footer: string;
  children: ReactNode;
};

export function StoryStep(properties: StoryStepProperties): ReactNode {
  const { elementReference, isRevealed } = useReveal<HTMLLIElement>();

  return (
    <li ref={elementReference} data-reveal={isRevealed ? "shown" : "waiting"} className="mb-10 grid gap-y-4 lg:row-span-3 lg:mb-0 lg:grid-rows-subgrid">
      <h3 className="morph font-display text-[28px] leading-none" style={orderStyle(properties.order)}>
        {properties.title}
      </h3>
      <p className="morph text-base text-ash" style={orderStyle(properties.order + 1)}>
        {properties.body}
      </p>
      <div className="flex min-w-0 flex-col rounded-3xl border border-bone/10 bg-surface">
        <div className="flex items-center gap-2 border-b border-line px-4 py-3 text-xs">{properties.header}</div>
        <div className="flex flex-1 flex-col gap-2 p-3.5 text-[13px] leading-normal">{properties.children}</div>
        <p className="border-t border-line px-4 py-2.5 text-xs text-ash">{properties.footer}</p>
      </div>
    </li>
  );
}
