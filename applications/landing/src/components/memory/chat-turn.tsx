import type { ReactNode } from "react";

import { orderStyle } from "@/components/motion/morph-text";
import type { ChatTurn } from "@/content/story";

const ACTION_MARKS = {
  failed: { mark: "✕", label: "Failed", color: "text-blood-bright" },
  passed: { mark: "✓", label: "Passed", color: "text-bone" },
  edited: { mark: "✎", label: "Edited", color: "text-ash" },
};

const SECRET_DELAY = 10;

export function ChatLine(properties: { turn: ChatTurn; order: number }): ReactNode {
  const { turn, order } = properties;

  if (turn.speaker === "user") {
    return (
      <p className="morph ml-8 self-end rounded-2xl rounded-br-md bg-bone/10 px-3.5 py-2" style={orderStyle(order)}>
        {turn.text}
      </p>
    );
  }

  if (turn.speaker === "agent") {
    return (
      <p className="morph mr-8 rounded-2xl rounded-bl-md border border-bone/10 px-3.5 py-2" style={orderStyle(order)}>
        {turn.text}
      </p>
    );
  }

  const action = ACTION_MARKS[turn.action];

  return (
    <div className="morph flex gap-2.5 px-1 text-xs leading-relaxed" style={orderStyle(order)}>
      <span className={`w-3 shrink-0 text-center ${action.color}`}>
        <span aria-hidden="true">{action.mark}</span>
        <span className="sr-only">{action.label}</span>
      </span>
      <p className="min-w-0 text-ash">
        <span className="font-mono text-[11px] break-words text-bone/85">{turn.command}</span>
        {turn.secret ? <Secret secret={turn.secret} order={order + SECRET_DELAY} /> : null}
        {turn.detail ? <span className="block">{turn.detail}</span> : null}
      </p>
    </div>
  );
}

function Secret(properties: { secret: string; order: number }): ReactNode {
  return (
    <span className="ml-1.5 inline-grid align-bottom font-mono text-[11px]">
      <span aria-hidden="true" className="secret col-start-1 row-start-1 text-blood-bright opacity-0" style={orderStyle(properties.order)}>
        {properties.secret}
      </span>
      <span className="morph col-start-1 row-start-1 justify-self-start rounded bg-clot/70 px-1.5 text-bone" style={orderStyle(properties.order + 3)}>
        [redacted]
      </span>
    </span>
  );
}
