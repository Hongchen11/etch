import type { ReactNode } from "react";

import { Section } from "@/components/layout/section";
import { Loop } from "@/components/motion/loop";
import { Reveal } from "@/components/motion/reveal";
import { CutLine } from "@/components/network/cut-line";
import { PackageNode } from "@/components/network/package-node";
import { NETWORK_BOUNDARY_LABEL, NETWORK_LEAD, NETWORK_TITLE, PACKAGES } from "@/content/network";

export function Network(): ReactNode {
  return (
    <Section id="network" title={NETWORK_TITLE} lead={NETWORK_LEAD}>
      <Reveal>
        <Loop className="flex flex-col items-center gap-0 md:flex-row">
          <div className="w-full rounded-2xl bg-surface/70 p-4 md:flex-1">
            <p className="mb-3 text-xs text-ash">{NETWORK_BOUNDARY_LABEL}</p>
            <ul className="grid grid-cols-2 gap-2 sm:grid-cols-4">
              {PACKAGES.map((entry) => (
                <PackageNode key={entry.name} name={entry.name} capabilities={entry.capabilities} />
              ))}
            </ul>
          </div>
          <CutLine />
        </Loop>
      </Reveal>
    </Section>
  );
}
