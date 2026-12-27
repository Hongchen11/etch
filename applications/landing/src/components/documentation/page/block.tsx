import type { ReactNode } from "react";

import { CodeBlock } from "@/components/documentation/page/code-block";
import { DefinitionTable } from "@/components/documentation/page/definition-table";
import { InlineText } from "@/components/documentation/page/inline-text";
import { makeAnchor } from "@/content/documentation/model/anchor";
import type { DocumentationBlock } from "@/content/documentation/model/types";

type BlockProperties = {
  block: DocumentationBlock;
};

export function Block(properties: BlockProperties): ReactNode {
  const block = properties.block;

  if (block.kind === "heading") {
    return (
      <h2 id={makeAnchor(block.text)} className="scroll-mt-8 pt-6 font-display text-[26px] leading-tight">
        {block.text}
      </h2>
    );
  }

  if (block.kind === "code") return <CodeBlock text={block.text} />;

  if (block.kind === "table") return <DefinitionTable rows={block.rows} />;

  return (
    <p className="text-[13px] leading-relaxed text-ash">
      <InlineText text={block.text} />
    </p>
  );
}
