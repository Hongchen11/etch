import type { CSSProperties, ReactNode } from "react";

type PulseProperties = {
  startInPercent: number;
  position: number;
};

type PulseStyle = CSSProperties & { "--shift": string };

export function Pulse(properties: PulseProperties): ReactNode {
  const style: PulseStyle = {
    "--shift": `${50 - properties.startInPercent}%`,
    animationDelay: `${properties.position * 0.6}s`,
    animationDirection: properties.position % 2 === 0 ? "normal" : "reverse",
  };

  return (
    <span className="pulse absolute inset-0 opacity-0" style={style}>
      <span className="absolute -top-[3px] -ml-[3px] size-1.5 rounded-full bg-blood" style={{ left: `${properties.startInPercent}%` }} />
    </span>
  );
}
