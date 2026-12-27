import type { ReactNode } from "react";

import type { Agent } from "@/content/agents";

type AgentNodeProperties = {
  agent: Agent;
};

export function AgentNode(properties: AgentNodeProperties): ReactNode {
  const Logo = properties.agent.logo;

  return (
    <li className="flex flex-col items-center gap-2 text-center">
      <span className="grid size-11 place-items-center rounded-xl bg-surface">
        <Logo />
      </span>
      <span className="text-[11px] leading-tight text-ash sm:text-xs">{properties.agent.name}</span>
    </li>
  );
}
