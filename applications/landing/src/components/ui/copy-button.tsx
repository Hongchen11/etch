"use client";

import { useState, type ReactNode } from "react";

type CopyButtonProperties = {
  text: string;
};

export function CopyButton(properties: CopyButtonProperties): ReactNode {
  const [status, setStatus] = useState("Copy");

  async function copyText(): Promise<void> {
    try {
      await navigator.clipboard.writeText(properties.text);
      setStatus("Copied");
    } catch {
      setStatus("Select and copy");
    }

    setTimeout(() => setStatus("Copy"), 2000);
  }

  return (
    <button
      type="button"
      onClick={copyText}
      className="shrink-0 cursor-pointer self-end rounded-md border border-line px-3 py-1.5 text-xs text-bone transition-colors hover:border-bone/40"
    >
      <span aria-live="polite">{status}</span>
    </button>
  );
}
