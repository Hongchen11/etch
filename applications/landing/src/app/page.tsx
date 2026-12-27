import type { ReactNode } from "react";

import { Logo } from "@/components/logo";

const REPOSITORY_URL = "https://github.com/francogalfre/etch";

export default function HomePage(): ReactNode {
  return (
    <main className="mx-auto flex min-h-dvh max-w-3xl flex-col items-center justify-center gap-8 px-6 text-center">
      <div className="flex items-center gap-4">
        <Logo sizeInPixels={64} />
        <span className="font-display text-6xl font-semibold tracking-tight">etch</span>
      </div>

      <p className="text-xl text-ash">The fastest memory for coding agents. Captures every session in 4 ms and keeps only what matters.</p>

      <a href={REPOSITORY_URL} className="rounded-full border border-ash/30 px-5 py-3 text-sm hover:border-bone">
        Follow on GitHub
      </a>
    </main>
  );
}
