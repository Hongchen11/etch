import type { ReactNode } from "react";

import { Reveal } from "@/components/motion/reveal";

type SectionProperties = {
  id: string;
  title: string;
  lead?: string;
  children: ReactNode;
};

export function Section(properties: SectionProperties): ReactNode {
  return (
    <section aria-labelledby={`${properties.id}-title`} className="px-5 py-12 sm:px-16 sm:py-14">
      <Reveal>
        <h2 id={`${properties.id}-title`} className="font-display text-[30px] leading-tight sm:text-[38px]">
          {properties.title}
        </h2>
        {properties.lead ? <p className="mt-2 max-w-md text-sm leading-relaxed text-ash">{properties.lead}</p> : null}
      </Reveal>
      <div className="mt-7">{properties.children}</div>
    </section>
  );
}
