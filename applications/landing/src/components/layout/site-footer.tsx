import type { ReactNode } from "react";

import { Reveal } from "@/components/motion/reveal";
import { TextLink } from "@/components/ui/text-link";
import { ARTWORK_CREDIT, REPOSITORY_URL } from "@/content/site";

export function SiteFooter(): ReactNode {
  return (
    <footer className="border-t border-line px-6 py-10 text-xs leading-relaxed text-ash sm:px-12">
      <Reveal className="space-y-3">
        <p>
          <TextLink href={REPOSITORY_URL}>Etch on GitHub</TextLink>, MIT license.
        </p>
        <p className="max-w-md">{ARTWORK_CREDIT}</p>
      </Reveal>
    </footer>
  );
}
