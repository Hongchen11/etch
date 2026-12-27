import type { ReactNode } from "react";

import { Sidebar } from "@/components/documentation/navigation/sidebar";

type MenuDrawerProperties = {
  currentSlug: string;
};

export function MenuDrawer(properties: MenuDrawerProperties): ReactNode {
  return (
    <div className="mb-8 md:hidden">
      <button type="button" popoverTarget="documentation-menu" className="cursor-pointer rounded-md bg-surface px-3 py-2 text-[13px]">
        Menu
      </button>
      <div
        id="documentation-menu"
        popover="auto"
        className="drawer fixed inset-y-0 left-0 m-0 h-dvh max-h-none w-72 max-w-[80vw] overflow-y-auto bg-surface px-7 py-6 text-bone"
      >
        <button type="button" popoverTarget="documentation-menu" popoverTargetAction="hide" className="mb-6 cursor-pointer py-1 text-[13px] text-ash">
          Close
        </button>
        <Sidebar currentSlug={properties.currentSlug} />
      </div>
    </div>
  );
}
