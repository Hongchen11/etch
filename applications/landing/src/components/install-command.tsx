import type { ReactNode } from "react";

import { CopyButton } from "@/components/copy-button";
import { INSTALL_COMMANDS } from "@/links";

export function InstallCommand(): ReactNode {
  return (
    <div className="flex flex-col items-start gap-4 rounded-xl border border-bone/15 bg-surface/90 p-4 sm:flex-row sm:items-center sm:p-5">
      <pre className="w-full min-w-0 font-mono text-[13px] leading-7 whitespace-pre-wrap break-all md:break-normal">
        {INSTALL_COMMANDS.map((command) => (
          <code key={command} className="block pl-4 -indent-4 before:mr-2 before:text-ash before:content-['$']">
            {command}
          </code>
        ))}
      </pre>
      <CopyButton text={INSTALL_COMMANDS.join("\n")} />
    </div>
  );
}
