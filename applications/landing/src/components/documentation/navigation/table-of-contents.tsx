import type { ReactNode } from "react";

import { makeAnchor } from "@/content/documentation/model/anchor";
import type { DocumentationPage } from "@/content/documentation/model/types";

type TableOfContentsProperties = {
  page: DocumentationPage;
};

export function TableOfContents(properties: TableOfContentsProperties): ReactNode {
  const titles = properties.page.blocks.flatMap((block) => (block.kind === "heading" ? [block.text] : []));

  if (titles.length === 0) return null;

  return (
    <nav aria-label="On this page" className="hidden lg:sticky lg:top-8 lg:block lg:self-start">
      <p className="text-xs text-bone">On this page</p>
      <ul className="mt-2 text-xs text-ash">
        {titles.map((title) => (
          <li key={title}>
            <a href={`#${makeAnchor(title)}`} className="block py-1.5 transition-colors hover:text-bone">
              {title}
            </a>
          </li>
        ))}
      </ul>
    </nav>
  );
}
