"use client";

import { useInView, useReducedMotion } from "motion/react";
import * as m from "motion/react-m";
import { useEffect, useRef, useState, type ReactNode } from "react";

import { riseVariants } from "@/components/motion/variants";

type RevealProperties = {
  children: ReactNode;
  className?: string;
  delayInSeconds?: number;
};

export function Reveal(properties: RevealProperties): ReactNode {
  const elementReference = useRef<HTMLDivElement>(null);
  const isInView = useInView(elementReference, { once: true, margin: "0px 0px -24px 0px" });
  const shouldReduceMotion = useReducedMotion();
  const [isBelowFold, setIsBelowFold] = useState(false);

  useEffect(() => {
    const element = elementReference.current;

    if (element && element.getBoundingClientRect().top > window.innerHeight) setIsBelowFold(true);
  }, []);

  const isHidden = isBelowFold && !isInView && !shouldReduceMotion;

  return (
    <m.div
      ref={elementReference}
      initial={false}
      animate={isHidden ? "hidden" : "visible"}
      variants={riseVariants}
      custom={properties.delayInSeconds}
      className={properties.className}
    >
      {properties.children}
    </m.div>
  );
}
