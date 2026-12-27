import Image from "next/image";
import type { ReactNode } from "react";

import sleepOfReason from "@/assets/artwork/sleep-of-reason.jpg";
import { Section } from "@/components/layout/section";
import { Reveal } from "@/components/motion/reveal";
import { AHEAD_POINTS, AHEAD_TITLE } from "@/content/still-ahead";

export function StillAhead(): ReactNode {
  return (
    <Section id="ahead" title={AHEAD_TITLE}>
      <div className="grid gap-10 sm:grid-cols-[1fr_14rem] sm:items-start">
        <ul className="divide-y divide-line">
          {AHEAD_POINTS.map((point, position) => (
            <li key={point}>
              <Reveal delayInSeconds={position * 0.08} className="py-4 text-sm leading-relaxed text-ash first:pt-0">
                {point}
              </Reveal>
            </li>
          ))}
        </ul>
        <Reveal className="mx-auto w-full max-w-56">
          <Image
            src={sleepOfReason}
            alt="Francisco Goya's etching The sleep of reason produces monsters: a man sleeps at his desk while owls and bats gather behind him."
            quality={75}
            sizes="224px"
            className="h-auto w-full rounded-lg border border-line brightness-[0.6] grayscale"
          />
        </Reveal>
      </div>
    </Section>
  );
}
