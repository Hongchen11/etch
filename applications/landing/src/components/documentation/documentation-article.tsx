import type { ReactNode } from "react";

import { DocumentationBlockView } from "@/components/documentation/documentation-block";
import { Reveal } from "@/components/motion/reveal";
import type { DocumentationSection } from "@/content/documentation/types";

type DocumentationArticleProperties = {
  section: DocumentationSection;
};

export function DocumentationArticle(properties: DocumentationArticleProperties): ReactNode {
  return (
    <section id={properties.section.id} aria-labelledby={`${properties.section.id}-title`} className="scroll-mt-8">
      <Reveal>
        <h2 id={`${properties.section.id}-title`} className="font-display text-[30px] leading-tight">
          {properties.section.title}
        </h2>
        <div className="mt-5 space-y-6">
          {properties.section.blocks.map((block, position) => (
            <DocumentationBlockView key={position} block={block} />
          ))}
        </div>
      </Reveal>
    </section>
  );
}
