import Image from "next/image";
import type { ReactNode } from "react";

import creationOfLight from "@/assets/artwork/martin-creation-of-light.jpg";
import { AgentPrompt } from "@/components/install/agent-prompt";
import { InstallCommand } from "@/components/install/install-command";
import { MorphText, orderStyle } from "@/components/motion/morph-text";
import { RevealGroup } from "@/components/motion/reveal-group";
import { AGENTS } from "@/content/agents";

const CLOSING_ALT = "John Martin, The Creation of Light: a figure in a vast cloud, lit by a shaft from a pale orb.";

export function Closing(): ReactNode {
  return (
    <section aria-labelledby="closing-title" className="relative px-6 py-40 text-center sm:py-56">
      <div className="dissolve absolute inset-0 -z-10 overflow-clip">
        <Image src={creationOfLight} alt={CLOSING_ALT} fill quality={92} sizes="(max-width: 640px) 1200px, 100vw" className="object-cover opacity-50" />
      </div>
      <RevealGroup className="flex flex-col items-center">
        <h2 id="closing-title" className="font-display text-[40px] leading-tight sm:text-[60px]">
          <MorphText text="One memory, any agent." />
        </h2>
        <ul className="mt-10 flex flex-wrap justify-center gap-x-8 gap-y-4 text-sm">
          {AGENTS.map((agent, position) => (
            <li key={agent.name} className="morph flex items-center gap-2" style={orderStyle(4 + position * 2)}>
              <agent.logo />
              {agent.name}
            </li>
          ))}
        </ul>
        <div className="morph mt-12 flex flex-col items-center gap-3 sm:flex-row" style={orderStyle(14)}>
          <InstallCommand />
          <AgentPrompt />
        </div>
        <p className="morph mt-10 max-w-md text-xs leading-relaxed text-bone/70" style={orderStyle(18)}>
          No network access. The optional session review, off by default, sends the redacted session to your own Claude account.
        </p>
      </RevealGroup>
    </section>
  );
}
