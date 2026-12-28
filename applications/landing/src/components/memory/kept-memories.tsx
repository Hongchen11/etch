import type { ReactNode } from "react";

import { orderStyle } from "@/components/motion/morph-text";
import { KEPT_MEMORIES } from "@/content/story";

export function KeptMemories(properties: { startOrder: number }): ReactNode {
  return (
    <ul className="space-y-2">
      {KEPT_MEMORIES.map((memory, position) => (
        <li key={memory.id} className="morph rounded-xl border border-bone/10 bg-night px-3 py-3 text-xs leading-relaxed" style={orderStyle(properties.startOrder + position * 3)}>
          <span className="flex justify-between text-ash">
            <span>{memory.kind}</span>
            <span className="font-mono">{memory.id}</span>
          </span>
          <span className="mt-1 block text-[13px]">{memory.text}</span>
        </li>
      ))}
    </ul>
  );
}
