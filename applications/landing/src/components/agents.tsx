import type { ReactNode } from "react";

const AGENT_NAMES = ["Claude Code", "Codex", "Cursor", "Gemini CLI", "opencode"] as const;

export function Agents(): ReactNode {
  return (
    <section aria-labelledby="agents-title" className="mx-auto max-w-6xl px-5 py-20 sm:px-8">
      <h2 id="agents-title" className="max-w-2xl font-display text-2xl font-semibold text-ash">
        One memory, whichever agent you open. <code className="font-mono text-lg">etch init</code> connects it.
      </h2>
      <ul className="mt-8 flex flex-wrap gap-x-10 gap-y-3 font-display text-4xl font-semibold tracking-tight sm:text-6xl">
        {AGENT_NAMES.map((name) => (
          <li key={name}>{name}</li>
        ))}
      </ul>
    </section>
  );
}
