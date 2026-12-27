import type { ReactNode } from "react";

import { TerminalLine } from "@/components/hook/terminal-line";
import { Reveal } from "@/components/motion/reveal";
import { HOOK_CAPTION, TERMINAL_STEPS } from "@/content/hook";

export function HookTerminal(): ReactNode {
  return (
    <Reveal>
      <figure>
        <ol className="space-y-4 rounded-lg border border-line bg-surface p-5 font-mono text-xs">
          {TERMINAL_STEPS.map((step, position) => (
            <TerminalLine key={step.outcome} step={step} position={position} />
          ))}
        </ol>
        <figcaption className="mt-3 text-xs text-ash">{HOOK_CAPTION}</figcaption>
      </figure>
    </Reveal>
  );
}
