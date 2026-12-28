import Link from "next/link";
import type { ReactNode } from "react";

import { Logo } from "@/components/ui/logo";
import { TextLink } from "@/components/ui/text-link";
import { AUTHOR, FOOTER_LINKS, LICENSE_NAME } from "@/content/site";

export function SiteFooter(): ReactNode {
  return (
    <footer className="mx-auto flex max-w-5xl flex-col gap-6 px-6 py-16 text-xs text-ash sm:flex-row sm:items-center sm:justify-between sm:px-12">
      <div className="flex items-center gap-3">
        <Logo sizeInPixels={18} />
        <p>{LICENSE_NAME}</p>
        <p>
          Made by <TextLink href={AUTHOR.url}>{AUTHOR.name}</TextLink>
        </p>
      </div>
      <nav aria-label="Footer" className="flex flex-wrap gap-x-6">
        {FOOTER_LINKS.map((link) => (
          <Link key={link.label} href={link.href} className="underline-grow py-3 hover:text-bone">
            {link.label}
          </Link>
        ))}
      </nav>
    </footer>
  );
}
