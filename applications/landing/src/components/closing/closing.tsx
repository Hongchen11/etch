import type { ReactNode } from "react";

import { InstallCommand } from "@/components/install/install-command";
import { Section } from "@/components/layout/section";
import { AGENTS } from "@/content/agents";
import { CLOSING_STEPS, CLOSING_TITLE, PRIVACY_NOTE } from "@/content/closing";

export function Closing(): ReactNode {
  return (
    <Section id="agents" title={CLOSING_TITLE}>
      <ul className="flex flex-wrap gap-x-7 gap-y-3 text-sm">
        {AGENTS.map((agent) => (
          <li key={agent.name} className="flex items-center gap-2">
            <agent.logo />
            {agent.name}
          </li>
        ))}
      </ul>
      <ol className="mt-8 grid gap-4 border-t border-line pt-6 sm:grid-cols-3 sm:gap-8">
        {CLOSING_STEPS.map((step) => (
          <li key={step.title}>
            <h3 className="font-display text-xl">{step.title}</h3>
            <p className="mt-1 text-sm leading-relaxed text-ash">{step.body}</p>
          </li>
        ))}
      </ol>
      <p className="mt-6 max-w-lg text-xs leading-relaxed text-ash">{PRIVACY_NOTE}</p>
      <div className="mt-8">
        <InstallCommand />
      </div>
    </Section>
  );
}
