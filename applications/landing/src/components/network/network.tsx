import type { ReactNode } from "react";

import { Section } from "@/components/layout/section";
import { Loop } from "@/components/motion/loop";
import { Reveal } from "@/components/motion/reveal";
import { BoundaryRings } from "@/components/network/boundary-rings";
import { NETWORK_BOUNDARY_LABEL, NETWORK_LEAD, NETWORK_TITLE } from "@/content/network";

export function Network(): ReactNode {
  return (
    <Section id="network" title={NETWORK_TITLE} lead={NETWORK_LEAD}>
      <Reveal>
        <Loop className="flex flex-col items-center gap-4">
          <BoundaryRings />
          <p className="text-xs text-ash">{NETWORK_BOUNDARY_LABEL}</p>
        </Loop>
      </Reveal>
    </Section>
  );
}
