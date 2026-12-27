import type { ReactNode } from "react";

import { REPOSITORY_URL } from "@/links";

export function SiteFooter(): ReactNode {
  return (
    <footer className="border-t border-bone/10">
      <div className="mx-auto flex max-w-6xl flex-col gap-6 px-5 py-12 text-sm text-ash sm:px-8 md:flex-row md:justify-between">
        <p>
          <a href={REPOSITORY_URL} className="text-bone underline underline-offset-4">
            Etch on GitHub
          </a>
          . Released under the MIT license.
        </p>
        <p className="max-w-xl">
          Artwork: Arnold Böcklin, Island of the Dead (1880). Albrecht Dürer, Melencolia I (1514). Francisco Goya, The sleep of reason produces monsters
          (1799). Public domain, from The Metropolitan Museum of Art Open Access.
        </p>
      </div>
    </footer>
  );
}
