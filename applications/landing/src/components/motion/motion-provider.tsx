"use client";

import { domAnimation, LazyMotion } from "motion/react";
import type { ReactNode } from "react";

type MotionProviderProperties = {
  children: ReactNode;
};

export function MotionProvider(properties: MotionProviderProperties): ReactNode {
  return (
    <LazyMotion features={domAnimation} strict>
      {properties.children}
    </LazyMotion>
  );
}
