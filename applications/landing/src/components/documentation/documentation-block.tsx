import type { ReactNode } from "react";

import { CommandLine } from "@/components/documentation/command-line";
import type { DocumentationBlock } from "@/content/documentation/types";

type DocumentationBlockViewProperties = {
  block: DocumentationBlock;
};

export function DocumentationBlockView(properties: DocumentationBlockViewProperties): ReactNode {
  return (
    <div>
      {properties.block.heading ? <h3 className="mb-1 font-display text-xl">{properties.block.heading}</h3> : null}
      {properties.block.text ? <p className="max-w-xl text-[13px] leading-relaxed text-ash">{properties.block.text}</p> : null}
      {properties.block.commands ? (
        <ul className="mt-3 max-w-xl space-y-2">
          {properties.block.commands.map((entry) => (
            <CommandLine key={entry.command} entry={entry} />
          ))}
        </ul>
      ) : null}
    </div>
  );
}
