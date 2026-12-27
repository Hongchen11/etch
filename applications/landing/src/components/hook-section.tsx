import type { ReactNode } from "react";

import { HookTerminal } from "@/components/hook-terminal";
import { readBarText } from "@/benchmark/summary";

export function HookSection(): ReactNode {
  return (
    <section aria-labelledby="hook-title" className="mx-auto grid max-w-6xl items-center gap-12 px-5 py-20 sm:px-8 lg:grid-cols-[1fr_1.2fr]">
      <div>
        <h2 id="hook-title" className="font-display text-4xl font-semibold tracking-tight sm:text-5xl">
          It sits on the hot path, so it gets out of the way.
        </h2>
        <p className="mt-6 max-w-md leading-relaxed text-ash">
          A memory hook runs every time your agent does something. Etch reads the event, writes it to SQLite and exits. claude-mem takes{" "}
          {readBarText("toolHook", "claude-mem")} on each tool call to post it to a worker that stays running.
        </p>
      </div>
      <HookTerminal />
    </section>
  );
}
