import type { ReactNode } from "react";

import { SessionRow } from "@/components/flow/session-row";
import { Section } from "@/components/layout/section";
import { AwaitingView } from "@/components/motion/awaiting-view";
import { FLOW_LEAD, FLOW_TITLE, SESSION_LINES } from "@/content/flow";

export function FlowSection(): ReactNode {
  return (
    <Section id="flow" title={FLOW_TITLE} lead={FLOW_LEAD}>
      <AwaitingView>
        <ul className="space-y-2">
          {SESSION_LINES.map((line, position) => (
            <SessionRow key={line.text} line={line} position={position} />
          ))}
        </ul>
      </AwaitingView>
    </Section>
  );
}
