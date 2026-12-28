import type { ReactNode } from "react";

import { ChatLine } from "@/components/memory/chat-turn";
import { orderStyle } from "@/components/motion/morph-text";
import { Logo } from "@/components/ui/logo";
import { INDEX_MEMORIES, RECALL_CHAT } from "@/content/story";

export function RecallChat(properties: { startOrder: number }): ReactNode {
  const chatOrder = properties.startOrder + INDEX_MEMORIES.length * 3 + 4;

  return (
    <>
      <div className="morph rounded-2xl border border-blood/40 bg-blood/10 px-3.5 py-3" style={orderStyle(properties.startOrder)}>
        <p className="flex items-center gap-2 text-[11px] font-medium">
          <Logo sizeInPixels={12} />
          Etch added this before your first message
        </p>
        <ul className="mt-2 space-y-1.5">
          {INDEX_MEMORIES.map((memory, position) => (
            <li key={memory} className="morph truncate" style={orderStyle(properties.startOrder + 3 + position * 3)}>
              {memory}
            </li>
          ))}
        </ul>
      </div>
      {RECALL_CHAT.map((turn, position) => (
        <ChatLine key={position} turn={turn} order={chatOrder + position * 5} />
      ))}
    </>
  );
}
