import Link from "next/link";
import type { ReactNode } from "react";

import { makePagePath } from "@/content/documentation/model/path";
import type { DocumentationGroup } from "@/content/documentation/model/types";

type SidebarGroupProperties = {
  group: DocumentationGroup;
  currentSlug: string;
};

export function SidebarGroup(properties: SidebarGroupProperties): ReactNode {
  return (
    <div>
      <p className="font-display text-lg leading-tight">{properties.group.title}</p>
      <ul className="mt-2 text-[13px] text-ash">
        {properties.group.pages.map((page) => (
          <li key={page.slug}>
            <Link
              href={makePagePath(page.slug)}
              aria-current={page.slug === properties.currentSlug ? "page" : undefined}
              className="relative block py-1.5 transition-colors hover:text-bone aria-[current=page]:text-bone aria-[current=page]:before:absolute aria-[current=page]:before:top-1/2 aria-[current=page]:before:-left-3 aria-[current=page]:before:size-1 aria-[current=page]:before:-translate-y-1/2 aria-[current=page]:before:rounded-full aria-[current=page]:before:bg-blood"
            >
              {page.title}
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
