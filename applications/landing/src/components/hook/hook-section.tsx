import type { ReactNode } from "react";

import { HookTerminal } from "@/components/hook/hook-terminal";
import { Section } from "@/components/layout/section";
import { HOOK_LEAD, HOOK_TITLE } from "@/content/hook";

export function HookSection(): ReactNode {
  return (
    <Section id="hook" title={HOOK_TITLE} lead={HOOK_LEAD}>
      <HookTerminal />
    </Section>
  );
}
