import type { Variants } from "motion/react";

export const ENTRANCE_EASE = [0.16, 1, 0.3, 1] as const;

const ENTRANCE_DURATION_IN_SECONDS = 0.6;

const INSTANT = { duration: 0 };

export const riseVariants: Variants = {
  hidden: { opacity: 0, y: 12, filter: "blur(4px)", transition: INSTANT },
  visible: (delayInSeconds: number = 0) => ({
    opacity: 1,
    y: 0,
    filter: "blur(0px)",
    transition: { duration: ENTRANCE_DURATION_IN_SECONDS, ease: ENTRANCE_EASE, delay: delayInSeconds },
  }),
};

export const growVariants: Variants = {
  hidden: { scaleX: 0, transition: INSTANT },
  visible: { scaleX: 1, transition: { duration: 0.9, ease: ENTRANCE_EASE, delay: 0.15 } },
};

export const lineVariants: Variants = {
  hidden: { opacity: 0, x: -6, transition: INSTANT },
  visible: (position: number = 0) => ({ opacity: 1, x: 0, transition: { duration: 0.4, delay: 0.2 + position * 0.25 } }),
};
