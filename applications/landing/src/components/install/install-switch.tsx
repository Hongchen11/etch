"use client";

import type { ReactNode } from "react";

import type { InstallOptionId } from "@/components/install/install-command";
import { INSTALL_OPTIONS } from "@/content/site";

type InstallSwitchProperties = {
  selectedId: InstallOptionId;
  onSelect: (id: InstallOptionId) => void;
};

export function InstallSwitch(properties: InstallSwitchProperties): ReactNode {
  return (
    <div role="group" aria-label="Install with" className="mt-2 flex justify-center gap-1">
      {INSTALL_OPTIONS.map((option) => (
        <button
          key={option.id}
          type="button"
          aria-pressed={option.id === properties.selectedId}
          onClick={() => properties.onSelect(option.id)}
          className="min-w-12 cursor-pointer rounded-md px-2 py-1 text-xs text-ash transition-colors hover:text-bone aria-pressed:bg-surface aria-pressed:text-bone"
        >
          {option.id}
        </button>
      ))}
    </div>
  );
}
