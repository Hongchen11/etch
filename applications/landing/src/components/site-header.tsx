import Link from "next/link";
import type { ReactNode } from "react";

import { Logo } from "@/components/logo";
import { REPOSITORY_URL } from "@/links";

export function SiteHeader(): ReactNode {
  return (
    <header className="relative z-10 mx-auto flex w-full max-w-6xl items-center justify-between px-5 py-5 sm:px-8">
      <Link href="/" className="flex items-center gap-2.5">
        <Logo sizeInPixels={30} />
        <span className="font-display text-2xl font-semibold tracking-tight">etch</span>
      </Link>

      <nav aria-label="Main" className="flex gap-6 text-sm text-ash">
        <Link href="/benchmark" className="py-2 hover:text-bone">
          Benchmark
        </Link>
        <a href={REPOSITORY_URL} className="py-2 hover:text-bone">
          GitHub
        </a>
      </nav>
    </header>
  );
}
