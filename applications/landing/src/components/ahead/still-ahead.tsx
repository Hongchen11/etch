import type { ReactNode } from "react";

import { Section } from "@/components/layout/section";
import { Reveal } from "@/components/motion/reveal";
import { AHEAD_CARDS, AHEAD_TITLE } from "@/content/still-ahead";

export function StillAhead(): ReactNode {
  return (
    <Section id="ahead" title={AHEAD_TITLE}>
      <ul className="grid gap-3 sm:grid-cols-2">
        {AHEAD_CARDS.map((card, position) => (
          <li key={card.tool}>
            <Reveal delayInSeconds={position * 0.1} className="h-full rounded-2xl bg-surface p-6">
              <h3 className="font-display text-2xl">{card.tool}</h3>
              <p className="mt-2 text-[13px] leading-relaxed text-ash">{card.body}</p>
            </Reveal>
          </li>
        ))}
      </ul>
    </Section>
  );
}
