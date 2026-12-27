import type { ReactNode } from "react";

type LogoProperties = {
  sizeInPixels: number;
};

export function Logo(properties: LogoProperties): ReactNode {
  return (
    <svg width={properties.sizeInPixels} height={properties.sizeInPixels} viewBox="0 0 120 120" role="img" aria-label="Etch">
      <g fill="var(--color-blood)" stroke="var(--color-blood)" strokeWidth="0.6" strokeLinejoin="round">
        <path d="M44 44 L12 44 A32 32 0 0 1 44 12 Z" />
        <path d="M44 44 L44 12 A32 32 0 0 1 76 44 Z" />
        <rect x="76" y="12" width="32" height="32" />
        <path d="M44 44 L44 76 A32 32 0 0 1 12 44 Z" />
        <path d="M44 44 L76 44 A32 32 0 0 1 44 76 Z" />
        <path d="M108 76 L76 76 A32 32 0 0 1 108 44 Z" />
        <rect x="12" y="76" width="32" height="32" />
        <path d="M76 76 L76 108 A32 32 0 0 1 44 76 Z" />
        <path d="M76 76 L108 76 A32 32 0 0 1 76 108 Z" />
      </g>
    </svg>
  );
}
