import type { ReactNode } from "react";

import { orderStyle } from "@/components/motion/morph-text";
import { SESSION_EVENTS } from "@/content/story";

export function RecordedEvents(properties: { startOrder: number }): ReactNode {
  return (
    <ul className="space-y-2">
      {SESSION_EVENTS.map((event, position) => (
        <li
          key={position}
          className={`morph flex items-start justify-between gap-3 rounded-xl border px-3 py-2.5 text-xs leading-relaxed ${event.isKept ? "border-blood/50 bg-blood/10" : "border-transparent text-ash"}`}
          style={orderStyle(properties.startOrder + position * 2)}
        >
          <span>{event.text}</span>
          <span className="shrink-0 text-ash">{event.detail}</span>
        </li>
      ))}
    </ul>
  );
}
