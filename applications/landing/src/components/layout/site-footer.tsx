import Link from "next/link";
import type { ReactNode } from "react";

import { Reveal } from "@/components/motion/reveal";
import { Logo } from "@/components/ui/logo";
import { TextLink } from "@/components/ui/text-link";
import { AUTHOR, FOOTER_LINKS, LICENSE_NAME } from "@/content/site";

export function SiteFooter(): ReactNode {
  return (
    <footer className="px-6 py-14 text-xs text-ash sm:px-16">
      <Reveal className="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-3">
          <Logo sizeInPixels={18} />
          <p>{LICENSE_NAME}</p>
          <p>
            Made by <TextLink href={AUTHOR.url}>{AUTHOR.name}</TextLink>
          </p>
        </div>
        <nav aria-label="Footer" className="flex gap-5">
          {FOOTER_LINKS.map((link) => (
            <Link key={link.label} href={link.href} className="py-1 transition-colors hover:text-bone">
              {link.label}
            </Link>
          ))}
        </nav>
      </Reveal>
    </footer>
  );
}
