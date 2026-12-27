import type { ReactNode } from "react";

import { CopyButton } from "@/components/ui/copy-button";
import { INSTALL_COMMAND } from "@/content/site";

export function InstallCommand(): ReactNode {
  return (
    <div className="flex items-center gap-2 rounded-lg border border-bone/5 bg-surface py-1.5 pr-1.5 pl-4 transition-colors hover:border-bone/10">
      <code className="min-w-0 flex-1 truncate text-left font-mono text-xs before:mr-2 before:text-blood before:content-['$']">{INSTALL_COMMAND}</code>
      <CopyButton text={INSTALL_COMMAND} />
    </div>
  );
}
