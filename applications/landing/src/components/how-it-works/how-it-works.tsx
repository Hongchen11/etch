import type { ReactNode } from "react";

import { StepPanel } from "@/components/how-it-works/step-panel";
import { Section } from "@/components/layout/section";
import { Reveal } from "@/components/motion/reveal";
import { HOW_STEPS, HOW_TITLE } from "@/content/how-it-works";

export function HowItWorks(): ReactNode {
  return (
    <Section id="how" title={HOW_TITLE}>
      <Reveal>
        <ol className="grid gap-3 md:grid-cols-3">
          {HOW_STEPS.map((step) => (
            <StepPanel key={step.id} id={step.id} title={step.title} body={step.body} />
          ))}
        </ol>
      </Reveal>
    </Section>
  );
}
