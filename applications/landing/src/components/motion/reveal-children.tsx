"use client";

import { useEffect, useRef, type ReactNode } from "react";

import { REVEAL_MARGIN } from "@/components/motion/use-reveal";

export function RevealChildren(properties: { children: ReactNode }): ReactNode {
  const elementReference = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue;

          entry.target.setAttribute("data-shown", "");
          observer.unobserve(entry.target);
        }
      },
      { rootMargin: REVEAL_MARGIN },
    );

    for (const child of elementReference.current?.children ?? []) observer.observe(child);

    return () => observer.disconnect();
  }, []);

  return (
    <div ref={elementReference} data-reveal-children="">
      {properties.children}
    </div>
  );
}
