import { Fragment, type ReactNode } from "react";

import { CopyButton } from "@/components/ui/copy-button";
import { INSTALL_COMMANDS } from "@/content/site";

export function InstallCommand(): ReactNode {
  return (
    <div className="flex flex-col items-start gap-3 rounded-lg border border-line bg-surface p-4">
      <pre className="w-full min-w-0 font-mono text-[11px] leading-6 wrap-break-word whitespace-pre-wrap text-ash">
        {INSTALL_COMMANDS.map((command) => (
          <code key={command} className="block pl-4 -indent-4 before:mr-2 before:text-blood before:content-['$']">
            {command.split("/").map((part, position) => (
              <Fragment key={position}>
                {position > 0 ? "/" : null}
                <wbr />
                {part}
              </Fragment>
            ))}
          </code>
        ))}
      </pre>
      <CopyButton text={INSTALL_COMMANDS.join("\n")} />
    </div>
  );
}
