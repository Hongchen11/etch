import type { ReactNode } from "react";

import { CopyButton } from "@/components/ui/copy-button";
import { INSTALL_COMMAND } from "@/content/site";

export function InstallCommand(): ReactNode {
  return (
    <div className="inline-flex items-center gap-3 rounded-full border border-bone/15 py-1 pr-1.5 pl-5 backdrop-blur-sm hover:border-bone/30">
      <code className="font-mono text-[13px]">
        <span aria-hidden="true" className="mr-2 text-blood">
          $
        </span>
        {INSTALL_COMMAND}
      </code>
      <CopyButton text={INSTALL_COMMAND} />
    </div>
  );
}
