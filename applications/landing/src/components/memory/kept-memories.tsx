import type { ReactNode } from "react";

import { orderStyle } from "@/components/motion/morph-text";
import { KEPT_MEMORIES, type KeptMemory } from "@/content/story";

const REPLACEMENT_DELAY = 14;

export function KeptMemories(properties: { startOrder: number }): ReactNode {
  return (
    <ul className="flex flex-1 flex-col gap-2">
      {KEPT_MEMORIES.map((memory, position) => (
        <MemoryCard key={memory.kind} memory={memory} order={properties.startOrder + position * 4} />
      ))}
    </ul>
  );
}

function MemoryCard(properties: { memory: KeptMemory; order: number }): ReactNode {
  const { memory, order } = properties;
  const replacementOrder = order + REPLACEMENT_DELAY;

  return (
    <li className="morph rounded-2xl border border-bone/10 bg-night px-3 py-2" style={orderStyle(order)}>
      <p className="flex items-center gap-2 text-[11px] font-medium text-blood-bright">
        <span aria-hidden="true" className="size-1.5 rounded-full bg-blood" />
        {memory.kind}
        {memory.replacement ? (
          <span className="morph ml-auto font-normal text-ash" style={orderStyle(replacementOrder)}>
            changed later
          </span>
        ) : null}
      </p>
      {memory.replacement ? (
        <>
          <p className="dimmed mt-1 truncate text-ash opacity-60" style={orderStyle(replacementOrder)}>
            <span className="relative">
              {memory.text}
              <span aria-hidden="true" className="strike absolute inset-x-0 top-1/2 h-px origin-left bg-blood" style={orderStyle(replacementOrder)} />
            </span>
          </p>
          <p className="morph truncate" style={orderStyle(replacementOrder + 5)}>
            {memory.replacement}
          </p>
        </>
      ) : (
        <p className="mt-1 truncate">{memory.text}</p>
      )}
    </li>
  );
}
