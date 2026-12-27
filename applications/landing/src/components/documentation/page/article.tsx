import type { ReactNode } from "react";

import { Block } from "@/components/documentation/page/block";
import { CopyPageButton } from "@/components/documentation/page/copy-page-button";
import { Entrance } from "@/components/motion/entrance";
import { Reveal } from "@/components/motion/reveal";
import { formatAsMarkdown } from "@/content/documentation/model/markdown";
import type { DocumentationPage } from "@/content/documentation/model/types";

type ArticleProperties = {
  page: DocumentationPage;
};

export function Article(properties: ArticleProperties): ReactNode {
  return (
    <Entrance>
      <article>
        <div className="flex justify-end">
          <CopyPageButton markdown={formatAsMarkdown(properties.page)} />
        </div>
        <h1 className="mt-2 font-display text-[40px] leading-none sm:text-[46px]">{properties.page.title}</h1>
        <p className="mt-4 text-[15px] leading-relaxed text-bone/75">{properties.page.lead}</p>
        <div className="mt-6 space-y-4">
          {properties.page.blocks.map((block, position) => (
            <Reveal key={position}>
              <Block block={block} />
            </Reveal>
          ))}
        </div>
      </article>
    </Entrance>
  );
}
