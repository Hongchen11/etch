import Link from "next/link";
import type { ReactNode } from "react";

import { Entrance } from "@/components/motion/entrance";
import { Logo } from "@/components/ui/logo";
import { NAVIGATION_LINKS } from "@/content/site";

export function SiteHeader(): ReactNode {
  return (
    <header className="border-b border-line">
      <Entrance className="flex h-14 items-center justify-between px-6 sm:px-12">
        <Link href="/" className="flex items-center gap-2 py-2">
          <Logo sizeInPixels={18} />
          <span className="font-display text-[15px] font-semibold">etch</span>
        </Link>
        <nav aria-label="Main" className="flex gap-5 text-[13px] text-ash">
          {NAVIGATION_LINKS.map((link) => (
            <Link key={link.href} href={link.href} className="py-2 transition-colors hover:text-bone">
              {link.label}
            </Link>
          ))}
        </nav>
      </Entrance>
    </header>
  );
}
