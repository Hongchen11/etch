import type { ReactNode } from "react";

import { Section } from "@/components/layout/section";
import { Reveal } from "@/components/motion/reveal";
import { HOW_STEPS, HOW_TITLE } from "@/content/how-it-works";

export function HowItWorks(): ReactNode {
  return (
    <Section id="how" title={HOW_TITLE}>
      <ol className="divide-y divide-line border-y border-line">
        {HOW_STEPS.map((step, position) => (
          <li key={step.title}>
            <Reveal delayInSeconds={position * 0.1} className="grid gap-1 py-5 sm:grid-cols-[8rem_1fr]">
              <h3 className="text-[13px] font-medium">{step.title}</h3>
              <p className="text-sm leading-relaxed text-ash">{step.body}</p>
            </Reveal>
          </li>
        ))}
      </ol>
    </Section>
  );
}
