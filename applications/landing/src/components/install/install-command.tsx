"use client";

import { useState, type ReactNode } from "react";

import { InstallSwitch } from "@/components/install/install-switch";
import { CopyButton } from "@/components/ui/copy-button";
import { INSTALL_OPTIONS } from "@/content/site";

export type InstallOptionId = (typeof INSTALL_OPTIONS)[number]["id"];

export function InstallCommand(): ReactNode {
  const [selectedId, setSelectedId] = useState<InstallOptionId>("npm");
  const selected = INSTALL_OPTIONS.find((option) => option.id === selectedId) ?? INSTALL_OPTIONS[0];

  return (
    <div>
      <div className="flex items-center gap-2 rounded-lg border border-line bg-surface py-1.5 pr-1.5 pl-4">
        <code className="min-w-0 flex-1 truncate text-left font-mono text-xs before:mr-2 before:text-blood before:content-['$']">
          {selected.command}
        </code>
        <CopyButton text={selected.command} />
      </div>
      <InstallSwitch selectedId={selectedId} onSelect={setSelectedId} />
    </div>
  );
}
