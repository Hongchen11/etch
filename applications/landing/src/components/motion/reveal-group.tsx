"use client";

import type { ReactNode } from "react";

import { useReveal } from "@/components/motion/use-reveal";

type RevealGroupProperties = {
  children: ReactNode;
  className?: string;
};

export function RevealGroup(properties: RevealGroupProperties): ReactNode {
  const { elementReference, isRevealed } = useReveal<HTMLDivElement>();

  return (
    <div ref={elementReference} data-reveal={isRevealed ? "shown" : "waiting"} className={properties.className}>
      {properties.children}
    </div>
  );
}
