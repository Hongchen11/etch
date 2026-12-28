import Link from "next/link";
import type { ReactNode } from "react";

import { orderStyle } from "@/components/motion/morph-text";
import { Logo } from "@/components/ui/logo";
import { NAVIGATION_LINKS } from "@/content/site";

export function SiteHeader(): ReactNode {
  return (
    <header className="relative z-20">
      <div className="mx-auto flex h-20 max-w-5xl items-center justify-between px-6 sm:px-12">
        <Link href="/" className="morph flex min-h-11 items-center gap-2">
          <Logo sizeInPixels={20} />
          <span className="font-wordmark text-[16px] font-semibold">etch</span>
        </Link>
        <nav aria-label="Main" className="flex gap-4 text-[13px] text-bone/70 sm:gap-8">
          {NAVIGATION_LINKS.map((link, position) => (
            <Link key={link.href} href={link.href} className="underline-grow morph py-3 hover:text-bone" style={orderStyle(2 + position * 2)}>
              {link.label}
            </Link>
          ))}
        </nav>
      </div>
    </header>
  );
}
