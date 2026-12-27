"use client";

import { useEffect } from "react";

function isTypingTarget(target: EventTarget | null): boolean {
  return target instanceof HTMLInputElement || target instanceof HTMLTextAreaElement;
}

export function useSearchShortcut(openSearch: () => void): void {
  useEffect(() => {
    function handleKey(event: KeyboardEvent): void {
      const isCommandK = (event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k";
      const isSlash = event.key === "/" && !isTypingTarget(event.target);

      if (!isCommandK && !isSlash) return;

      event.preventDefault();
      openSearch();
    }

    window.addEventListener("keydown", handleKey);

    return () => window.removeEventListener("keydown", handleKey);
  }, [openSearch]);
}
