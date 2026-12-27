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
    <section aria-labelledby={`${properties.id}-title`} className="border-t border-line px-6 py-20 sm:px-12 sm:py-28">
      <Reveal>
        <h2 id={`${properties.id}-title`} className="font-display text-[22px] font-semibold tracking-tight">
          {properties.title}
        </h2>
        {properties.lead ? <p className="mt-2 max-w-md text-sm leading-relaxed text-ash">{properties.lead}</p> : null}
      </Reveal>
      <div className="mt-10">{properties.children}</div>
    </section>
  );
}
