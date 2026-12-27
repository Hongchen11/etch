import type { ReactNode } from "react";

import { EventRow } from "@/components/flow/event-row";
import { MemoryCardView } from "@/components/flow/memory-card";
import { Section } from "@/components/layout/section";
import { Loop } from "@/components/motion/loop";
import { Reveal } from "@/components/motion/reveal";
import { FLOW_CAPTION, FLOW_EVENTS, FLOW_LEAD, FLOW_TITLE, MEMORY_CARDS } from "@/content/flow";

export function FlowSection(): ReactNode {
  return (
    <Section id="flow" title={FLOW_TITLE} lead={FLOW_LEAD}>
      <Reveal>
        <figure>
          <Loop className="grid grid-cols-[minmax(0,1fr)_minmax(0,9.5rem)] gap-2 sm:grid-cols-[minmax(0,1fr)_16rem] sm:gap-4">
            <ul className="grid grid-rows-6 gap-2">
              {FLOW_EVENTS.map((event, position) => (
                <EventRow key={event.label} event={event} position={position} />
              ))}
            </ul>
            <ul className="grid grid-rows-3 gap-2">
              {MEMORY_CARDS.map((card, position) => (
                <MemoryCardView key={card.kind} card={card} position={position} />
              ))}
            </ul>
          </Loop>
          <figcaption className="mt-4 text-xs text-ash">{FLOW_CAPTION}</figcaption>
        </figure>
      </Reveal>
    </Section>
  );
}
