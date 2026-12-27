import Link from "next/link";
import type { ReactNode } from "react";

type InlineTextProperties = {
  text: string;
};

const MARKED_PARTS = /(`[^`]+`|\[[^\]]+\]\([^)]+\))/;

const LINK = /^\[([^\]]+)\]\(([^)]+)\)$/;

export function InlineText(properties: InlineTextProperties): ReactNode {
  return properties.text.split(MARKED_PARTS).map((part, position) => {
    if (part.startsWith("`")) {
      return (
        <code key={position} className="rounded bg-surface px-1 py-0.5 font-mono text-[11px] wrap-break-word text-bone">
          {part.slice(1, -1)}
        </code>
      );
    }

    const [, label, target] = part.match(LINK) ?? [];

    if (!label || !target) return part;

    return (
      <Link key={position} href={target} className="text-bone underline decoration-bone/30 underline-offset-4">
        {label}
      </Link>
    );
  });
}
