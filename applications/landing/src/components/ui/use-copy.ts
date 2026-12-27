"use client";

import { useState } from "react";

type Copy = {
  status: string;
  copyText: () => Promise<void>;
};

const FEEDBACK_IN_MILLISECONDS = 2000;

export function useCopy(text: string): Copy {
  const [status, setStatus] = useState("");

  async function copyText(): Promise<void> {
    try {
      await navigator.clipboard.writeText(text);
      setStatus("Copied");
    } catch {
      setStatus("Could not copy");
    }

    setTimeout(() => setStatus(""), FEEDBACK_IN_MILLISECONDS);
  }

  return { status, copyText };
}
