import type { ReactNode } from "react";

type BrandIconProperties = {
  path: string;
};

export function BrandIcon(properties: BrandIconProperties): ReactNode {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" className="size-5">
      <path d={properties.path} />
    </svg>
  );
}
