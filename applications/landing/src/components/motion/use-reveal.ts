"use client";

import { useEffect, useRef, useState, type RefObject } from "react";

export const REVEAL_MARGIN = "0px 0px -60px 0px";

export function useReveal<ElementType extends Element>(): { elementReference: RefObject<ElementType | null>; isRevealed: boolean } {
  const elementReference = useRef<ElementType>(null);
  const [isRevealed, setIsRevealed] = useState(false);

  useEffect(() => {
    const element = elementReference.current;

    if (!element) return;

    const observer = new IntersectionObserver(
      (entries) => {
        if (!entries.some((entry) => entry.isIntersecting)) return;

        setIsRevealed(true);
        observer.disconnect();
      },
      { rootMargin: REVEAL_MARGIN },
    );

    observer.observe(element);

    return () => observer.disconnect();
  }, []);

  return { elementReference, isRevealed };
}
