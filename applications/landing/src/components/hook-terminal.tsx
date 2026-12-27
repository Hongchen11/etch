import type { CSSProperties, ReactNode } from "react";

import { readBarText } from "@/benchmark/summary";

type TerminalStep = {
  command: string;
  outcome: string;
  timing: string;
};

type TerminalLineStyle = CSSProperties & { "--line": number };

const TERMINAL_STEPS: TerminalStep[] = [
  { command: "etch hook UserPromptSubmit", outcome: "prompt saved", timing: readBarText("promptHook", "Etch") },
  { command: "etch hook PostToolUse", outcome: "failed test saved", timing: readBarText("toolHook", "Etch") },
  { command: "etch hook PostToolUse", outcome: "file change saved", timing: readBarText("toolHook", "Etch") },
  { command: "etch hook Stop", outcome: "session distilled into memories", timing: "" },
];

function readLineStyle(position: number): TerminalLineStyle {
  return { "--line": position };
}

export function HookTerminal(): ReactNode {
  return (
    <figure>
      <div className="terminal rounded-xl border border-bone/15 bg-surface p-5 font-mono text-[13px] sm:p-7">
        <ol className="space-y-5">
          {TERMINAL_STEPS.map((step, position) => (
            <li key={step.outcome} className="terminal-line" style={readLineStyle(position)}>
              <p className="before:mr-2 before:text-ash before:content-['$']">{step.command}</p>
              <p className="mt-1.5 flex flex-wrap justify-between gap-x-4 pl-4 text-ash">
                <span>{step.outcome}</span>
                <span className="ml-auto text-bone">{step.timing}</span>
              </p>
            </li>
          ))}
        </ol>
      </div>
      <figcaption className="mt-3 text-sm text-ash">An illustration of one session. The timings are the medians from the benchmark.</figcaption>
    </figure>
  );
}
