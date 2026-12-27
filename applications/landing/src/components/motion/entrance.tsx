import type { CSSProperties, ReactNode } from "react";

type EntranceProperties = {
  children: ReactNode;
  className?: string;
  delayInMilliseconds?: number;
};

export function Entrance(properties: EntranceProperties): ReactNode {
  const style: CSSProperties = { animationDelay: `${properties.delayInMilliseconds ?? 0}ms` };

  return (
    <div className={`entrance ${properties.className ?? ""}`} style={style}>
      {properties.children}
    </div>
  );
}
