import type { Metadata } from "next";
import type { ReactNode } from "react";

import { DocumentationArticle } from "@/components/documentation/documentation-article";
import { SideNavigation } from "@/components/documentation/side-navigation";
import { Entrance } from "@/components/motion/entrance";
import { DOCUMENTATION_LEAD, DOCUMENTATION_SECTIONS, DOCUMENTATION_TITLE } from "@/content/documentation";

export const metadata: Metadata = {
  title: DOCUMENTATION_TITLE,
  description: "Install Etch, connect your agent and manage its memory.",
};

export default function DocumentationPage(): ReactNode {
  return (
    <main className="px-6 pb-12 sm:px-16">
      <Entrance className="pt-16 pb-14">
        <h1 className="font-display text-[42px] leading-none sm:text-[56px]">{DOCUMENTATION_TITLE}</h1>
        <p className="mt-4 text-sm text-ash">{DOCUMENTATION_LEAD}</p>
      </Entrance>
      <div className="grid grid-cols-1 gap-12 md:grid-cols-[10rem_minmax(0,1fr)]">
        <SideNavigation />
        <div className="space-y-20">
          {DOCUMENTATION_SECTIONS.map((section) => (
            <DocumentationArticle key={section.id} section={section} />
          ))}
        </div>
      </div>
    </main>
  );
}
