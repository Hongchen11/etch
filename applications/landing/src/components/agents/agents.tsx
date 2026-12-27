import type { ReactNode } from "react";

import { Section } from "@/components/layout/section";
import { Reveal } from "@/components/motion/reveal";
import { AGENT_NAMES, AGENTS_TITLE } from "@/content/agents";

export function Agents(): ReactNode {
  return (
    <Section id="agents" title={AGENTS_TITLE}>
      <ul className="flex flex-wrap gap-2">
        {AGENT_NAMES.map((name, position) => (
          <li key={name}>
            <Reveal delayInSeconds={position * 0.06} className="rounded-md border border-line px-3 py-1.5 text-[13px] text-ash">
              {name}
            </Reveal>
          </li>
        ))}
      </ul>
    </Section>
  );
}
