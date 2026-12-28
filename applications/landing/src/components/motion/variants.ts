import type { Variants } from "motion/react";

export const ENTRANCE_EASE = [0.22, 1, 0.36, 1] as const;

const ENTRANCE_DURATION_IN_SECONDS = 1.1;

const INSTANT = { duration: 0 };

export const riseVariants: Variants = {
  hidden: { opacity: 0, y: 20, transition: INSTANT },
  visible: (delayInSeconds: number = 0) => ({
    opacity: 1,
    y: 0,
    transition: { duration: ENTRANCE_DURATION_IN_SECONDS, ease: ENTRANCE_EASE, delay: delayInSeconds },
  }),
};
