import type { ReactNode } from "react";

import { CountUp } from "@/components/motion/count-up";
import { Reveal } from "@/components/motion/reveal";
import { HERO_STATS } from "@/content/hero";

export function HeroStats(): ReactNode {
  return (
    <dl className="mx-auto grid max-w-xl grid-cols-3 px-6">
      {HERO_STATS.map((stat, position) => (
        <Reveal key={stat.label} delayInSeconds={position * 0.08} className="flex flex-col-reverse py-6 text-center">
          <dt className="mt-1 text-xs text-ash">{stat.label}</dt>
          <dd className="font-mono text-lg">
            <CountUp text={stat.text} />
          </dd>
        </Reveal>
      ))}
    </dl>
  );
}
