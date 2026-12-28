"use client";

import { usePathname } from "next/navigation";
import { useEffect, useLayoutEffect, useRef, type ReactNode } from "react";

import { VISITED_KEY } from "@/components/motion/visited-script";

export function EntranceMemory(): ReactNode {
  const pathname = usePathname();
  const firstPathname = useRef(pathname);

  useLayoutEffect(() => {
    if (pathname !== firstPathname.current) document.documentElement.dataset.seen = "";
  }, [pathname]);

  useEffect(() => {
    try {
      sessionStorage.setItem(VISITED_KEY, "1");
    } catch {}
  }, []);

  return null;
}
