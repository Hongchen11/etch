import type { ReactNode } from "react";

import { orderStyle } from "@/components/motion/morph-text";
import { INJECTED_LINES } from "@/content/story";

export function InjectedBlock(properties: { startOrder: number }): ReactNode {
  return (
    <div className="space-y-1.5 px-1 py-1 font-mono text-[11.5px] leading-relaxed">
      {INJECTED_LINES.map((line, position) => (
        <p key={line} className={`morph ${line.startsWith("#") ? "text-bone" : "text-ash"} ${line.endsWith(":") ? "pt-2" : ""}`} style={orderStyle(properties.startOrder + position * 2)}>
          {line}
        </p>
      ))}
    </div>
  );
}
