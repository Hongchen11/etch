"use client";

import { useInView } from "motion/react";
import { useEffect, useRef, useState, type ReactNode } from "react";

type LoopProperties = {
  children: ReactNode;
  className?: string;
};

export function Loop(properties: LoopProperties): ReactNode {
  const elementReference = useRef<HTMLDivElement>(null);
  const isInView = useInView(elementReference);
  const [isMounted, setIsMounted] = useState(false);

  useEffect(() => setIsMounted(true), []);

  return (
    <div ref={elementReference} data-playing={isMounted ? isInView : undefined} className={properties.className}>
      {properties.children}
    </div>
  );
}
