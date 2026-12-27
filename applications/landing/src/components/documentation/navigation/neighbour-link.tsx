import Link from "next/link";
import type { ReactNode } from "react";

import { makePagePath } from "@/content/documentation/model/path";
import type { DocumentationPage } from "@/content/documentation/model/types";

type NeighbourLinkProperties = {
  label: string;
  page: DocumentationPage;
  isNext?: boolean;
};

export function NeighbourLink(properties: NeighbourLinkProperties): ReactNode {
  return (
    <Link
      href={makePagePath(properties.page.slug)}
      className={`rounded-xl bg-surface px-4 py-3 hover:-translate-y-0.5 hover:bg-bone/6 ${properties.isNext ? "text-right" : ""}`}
    >
      <span className="block text-xs text-ash">{properties.label}</span>
      <span className="mt-1 block font-display text-lg leading-tight">{properties.page.title}</span>
    </Link>
  );
}
