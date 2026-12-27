"use client";

import * as m from "motion/react-m";
import { useRef, type ReactNode } from "react";

import { useAwaitingView } from "@/components/motion/use-awaiting-view";
import { riseVariants } from "@/components/motion/variants";

type RevealProperties = {
  children: ReactNode;
  className?: string;
  delayInSeconds?: number;
};

export function Reveal(properties: RevealProperties): ReactNode {
  const elementReference = useRef<HTMLDivElement>(null);
  const isAwaitingView = useAwaitingView(elementReference);

  return (
    <m.div
      ref={elementReference}
      initial={false}
      animate={isAwaitingView ? "hidden" : "visible"}
      variants={riseVariants}
      custom={properties.delayInSeconds}
      className={properties.className}
    >
      {properties.children}
    </m.div>
  );
}
