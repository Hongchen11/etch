import type { ReactNode } from "react";

import { CopyButton } from "@/components/ui/copy-button";

type CodeBlockProperties = {
  text: string;
};

export function CodeBlock(properties: CodeBlockProperties): ReactNode {
  return (
    <div className="flex items-start gap-2 rounded-lg bg-surface py-1 pr-1 pl-4">
      <pre tabIndex={0} className="min-w-0 flex-1 overflow-x-auto py-2 font-mono text-xs leading-6">
        <code>{properties.text}</code>
      </pre>
      <CopyButton text={properties.text} />
    </div>
  );
}
