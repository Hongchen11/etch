import Image from "next/image";
import type { ReactNode } from "react";

import melencolia from "@/assets/artwork/melencolia.jpg";
import { readBarText } from "@/benchmark/summary";

export function HowItWorks(): ReactNode {
  return (
    <section aria-labelledby="how-title" className="mx-auto grid max-w-6xl gap-12 px-5 py-20 sm:px-8 lg:grid-cols-[1.1fr_1fr] lg:gap-20">
      <div>
        <h2 id="how-title" className="font-display text-4xl font-semibold tracking-tight sm:text-5xl">
          How it works
        </h2>
        <div className="mt-8 max-w-prose space-y-6 text-lg leading-relaxed text-ash">
          <p>
            <strong className="font-medium text-bone">It listens.</strong> Your agent runs <code className="font-mono text-base">etch hook</code> on every
            prompt, tool call and session end. Each call writes a compact event to one SQLite file and exits. There is no background process and no
            port.
          </p>
          <p>
            <strong className="font-medium text-bone">It forgets most of it.</strong> When the session stops, plain rules keep the goal and the outcome,
            a command that failed and then passed with the files changed in between, and the corrections you typed. No model is called.
          </p>
          <p>
            <strong className="font-medium text-bone">It remembers when asked.</strong> The next session starts with the newest memories of the project.
            The agent can search, save and list more through {readBarText("toolCount", "Etch")} MCP tools that cost {readBarText("toolTokens", "Etch")}{" "}
            tokens, against {readBarText("toolTokens", "engram")} for engram.
          </p>
        </div>
      </div>
      <Image
        src={melencolia}
        alt="Albrecht Dürer's engraving Melencolia I: a winged figure sits among tools, scales, an hourglass and a magic square."
        quality={75}
        sizes="(max-width: 1024px) 100vw, 480px"
        className="mx-auto h-auto w-full max-w-md brightness-75 grayscale lg:max-w-none"
      />
    </section>
  );
}
