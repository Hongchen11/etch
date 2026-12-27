import type { ReactNode } from "react";

import { NeighbourLink } from "@/components/documentation/navigation/neighbour-link";
import { DOCUMENTATION_PAGES } from "@/content/documentation/groups";

type PageNavigationProperties = {
  currentSlug: string;
};

export function PageNavigation(properties: PageNavigationProperties): ReactNode {
  const position = DOCUMENTATION_PAGES.findIndex((page) => page.slug === properties.currentSlug);
  const previous = DOCUMENTATION_PAGES[position - 1];
  const next = DOCUMENTATION_PAGES[position + 1];

  return (
    <nav aria-label="Previous and next" className="mt-16 grid grid-cols-2 gap-3">
      {previous ? <NeighbourLink label="Previous" page={previous} /> : <span />}
      {next ? <NeighbourLink label="Next" page={next} isNext /> : null}
    </nav>
  );
}
