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
    <button type="button" onClick={copyText} className="shrink-0 cursor-pointer rounded-md bg-bone px-4 py-2 text-sm font-medium text-night hover:bg-ash">
      <span aria-live="polite">{status}</span>
    </button>
  );
}
