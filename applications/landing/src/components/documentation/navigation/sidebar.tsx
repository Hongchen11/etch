import type { ReactNode } from "react";

import { SidebarGroup } from "@/components/documentation/navigation/sidebar-group";
import { DOCUMENTATION_GROUPS } from "@/content/documentation/groups";

type SidebarProperties = {
  currentSlug: string;
};

export function Sidebar(properties: SidebarProperties): ReactNode {
  return (
    <nav aria-label="Documentation" className="space-y-7">
      {DOCUMENTATION_GROUPS.map((group) => (
        <SidebarGroup key={group.title} group={group} currentSlug={properties.currentSlug} />
      ))}
    </nav>
  );
}
