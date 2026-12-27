import type { ReactNode } from "react";

type PackageNodeProperties = {
  name: string;
  capabilities: readonly string[];
};

export function PackageNode(properties: PackageNodeProperties): ReactNode {
  return (
    <li className="rounded-xl bg-bone/3 p-3 last:col-span-2">
      <p className="font-mono text-[11px]">{properties.name}</p>
      <p className="mt-2 flex flex-wrap gap-1">
        {properties.capabilities.length === 0 ? <span className="text-[10px] text-ash">none</span> : null}
        {properties.capabilities.map((capability) => (
          <span key={capability} className="rounded bg-bone/5 px-1.5 py-0.5 text-[10px] text-ash">
            {capability}
          </span>
        ))}
      </p>
    </li>
  );
}
