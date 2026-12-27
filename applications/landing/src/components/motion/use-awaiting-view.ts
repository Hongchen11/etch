"use client";

import { useInView, useReducedMotion } from "motion/react";
import { useEffect, useState, type RefObject } from "react";

export function useAwaitingView(elementReference: RefObject<HTMLElement | null>): boolean {
  const isInView = useInView(elementReference, { once: true, margin: "0px 0px -40px 0px" });
  const shouldReduceMotion = useReducedMotion();
  const [isBelowFold, setIsBelowFold] = useState(false);

  useEffect(() => {
    const element = elementReference.current;

    if (element && element.getBoundingClientRect().top > window.innerHeight) setIsBelowFold(true);
  }, [elementReference]);

  return isBelowFold && !isInView && !shouldReduceMotion;
}
