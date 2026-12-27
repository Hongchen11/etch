import type { ReactNode } from "react";

import { DOCUMENTATION_SECTIONS } from "@/content/documentation";

export function SideNavigation(): ReactNode {
  return (
    <nav aria-label="Sections" className="md:sticky md:top-8 md:self-start">
      <ul className="flex flex-wrap gap-x-4 gap-y-1 text-[13px] text-ash md:flex-col">
        {DOCUMENTATION_SECTIONS.map((section) => (
          <li key={section.id}>
            <a href={`#${section.id}`} className="block py-1.5 transition-colors hover:text-bone">
              {section.title}
            </a>
          </li>
        ))}
      </ul>
    </nav>
  );
}
