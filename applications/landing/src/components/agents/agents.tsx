import type { ReactNode } from "react";

import { AgentNode } from "@/components/agents/agent-node";
import { Connectors } from "@/components/agents/connectors";
import { Core } from "@/components/agents/core";
import { Section } from "@/components/layout/section";
import { Loop } from "@/components/motion/loop";
import { Reveal } from "@/components/motion/reveal";
import { AGENTS, AGENTS_TITLE } from "@/content/agents";

export function Agents(): ReactNode {
  return (
    <Section id="agents" title={AGENTS_TITLE}>
      <Reveal>
        <Loop className="mx-auto max-w-2xl">
          <ul className="grid grid-cols-5">
            {AGENTS.map((agent) => (
              <AgentNode key={agent.name} agent={agent} />
            ))}
          </ul>
          <Connectors />
          <Core />
        </Loop>
      </Reveal>
    </Section>
  );
}
