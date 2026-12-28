"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";

type RevealGroupProperties = {
  children: ReactNode;
  className?: string;
};

export function RevealGroup(properties: RevealGroupProperties): ReactNode {
  const elementReference = useRef<HTMLDivElement>(null);
  const [state, setState] = useState<"idle" | "waiting" | "shown">("idle");

  useEffect(() => {
    const element = elementReference.current;

    if (!element || element.getBoundingClientRect().top < window.innerHeight * 0.85) return;

    const observer = new IntersectionObserver(
      (entries) => {
        if (!entries.some((entry) => entry.isIntersecting)) return;

        setState("shown");
        observer.disconnect();
      },
      { rootMargin: "0px 0px -15% 0px" },
    );

    setState("waiting");
    observer.observe(element);

    return () => observer.disconnect();
  }, []);

  return (
    <div ref={elementReference} data-reveal={state} className={properties.className}>
      {properties.children}
    </div>
  );
}
