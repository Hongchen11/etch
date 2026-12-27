"use client";

import { animate, useInView, useReducedMotion } from "motion/react";
import { useEffect, useRef, type ReactNode } from "react";

import { ENTRANCE_EASE } from "@/components/motion/variants";

type CountUpProperties = {
  text: string;
};

const FIRST_NUMBER = /\d[\d,]*(\.\d+)?/;

export function CountUp(properties: CountUpProperties): ReactNode {
  const elementReference = useRef<HTMLSpanElement>(null);
  const isInView = useInView(elementReference, { once: true });
  const shouldReduceMotion = useReducedMotion();

  useEffect(() => {
    const element = elementReference.current;
    const match = properties.text.match(FIRST_NUMBER);

    if (!element || !match || !isInView || shouldReduceMotion) return;

    const fractionDigits = match[1] ? match[1].length - 1 : 0;
    const format = { minimumFractionDigits: fractionDigits, maximumFractionDigits: fractionDigits };

    const controls = animate(0, Number(match[0].replaceAll(",", "")), {
      duration: 1.6,
      ease: ENTRANCE_EASE,
      onUpdate: (current) => {
        element.textContent = properties.text.replace(match[0], current.toLocaleString("en-US", format));
      },
    });

    return () => {
      controls.stop();
      element.textContent = properties.text;
    };
  }, [isInView, shouldReduceMotion, properties.text]);

  return (
    <span ref={elementReference} className="tabular-nums">
      {properties.text}
    </span>
  );
}
