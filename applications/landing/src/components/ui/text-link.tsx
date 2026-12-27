import Link from "next/link";
import type { ReactNode } from "react";

type TextLinkProperties = {
  href: string;
  children: ReactNode;
};

export function TextLink(properties: TextLinkProperties): ReactNode {
  return (
    <Link href={properties.href} className="text-bone underline decoration-bone/30 underline-offset-4 transition-colors hover:decoration-blood">
      {properties.children}
    </Link>
  );
}
