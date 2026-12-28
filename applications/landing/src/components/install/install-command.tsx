import type { ReactNode } from "react";

import { CopyButton } from "@/components/ui/copy-button";
import { INSTALL_COMMAND } from "@/content/site";

export function InstallCommand(): ReactNode {
  return (
    <div className="inline-flex min-h-12 items-center gap-3 rounded-full border border-bone/20 bg-night/30 pr-2 pl-5 backdrop-blur-sm transition-colors hover:border-bone/45">
      <code className="font-mono text-[13px]">
        <span aria-hidden="true" className="mr-2 text-blood-bright">
          $
        </span>
        {INSTALL_COMMAND}
      </code>
      <CopyButton text={INSTALL_COMMAND} />
    </div>
  );
}
