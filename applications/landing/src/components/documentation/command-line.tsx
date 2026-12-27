import type { ReactNode } from "react";

import { CopyButton } from "@/components/ui/copy-button";
import type { DocumentationCommand } from "@/content/documentation/types";

type CommandLineProperties = {
  entry: DocumentationCommand;
};

export function CommandLine(properties: CommandLineProperties): ReactNode {
  return (
    <li>
      <div className="flex items-center gap-2 rounded-lg bg-surface py-1 pr-1 pl-4">
        <code className="min-w-0 flex-1 truncate font-mono text-xs">{properties.entry.command}</code>
        <CopyButton text={properties.entry.command} />
      </div>
      {properties.entry.note ? <p className="mt-1 px-4 text-xs text-ash">{properties.entry.note}</p> : null}
    </li>
  );
}
