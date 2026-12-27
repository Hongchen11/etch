"use client";

import { useRef, type ReactNode } from "react";

import { useAwaitingView } from "@/components/motion/use-awaiting-view";

type AwaitingViewProperties = {
  children: ReactNode;
  className?: string;
};

export function AwaitingView(properties: AwaitingViewProperties): ReactNode {
  const elementReference = useRef<HTMLDivElement>(null);
  const isAwaitingView = useAwaitingView(elementReference);

  return (
    <div ref={elementReference} data-awaiting={isAwaitingView ? "" : undefined} className={`group ${properties.className ?? ""}`}>
      {properties.children}
    </div>
  );
}
