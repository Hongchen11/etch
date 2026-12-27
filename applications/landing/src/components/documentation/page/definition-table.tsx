import type { ReactNode } from "react";

import { InlineText } from "@/components/documentation/page/inline-text";

type DefinitionTableProperties = {
  rows: [string, string][];
};

export function DefinitionTable(properties: DefinitionTableProperties): ReactNode {
  return (
    <dl className="text-[13px]">
      {properties.rows.map(([term, description]) => (
        <div key={term} className="grid gap-1 border-t border-line py-3 last:border-b sm:grid-cols-[13rem_minmax(0,1fr)] sm:gap-4">
          <dt className="font-mono text-[11px] leading-5 break-all">{term}</dt>
          <dd className="leading-relaxed text-bone/70">
            <InlineText text={description} />
          </dd>
        </div>
      ))}
    </dl>
  );
}
