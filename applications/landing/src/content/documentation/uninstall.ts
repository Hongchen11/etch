import type { DocumentationSection } from "@/content/documentation/types";

export const UNINSTALL_SECTION: DocumentationSection = {
  id: "uninstall",
  title: "Uninstall",
  blocks: [
    {
      text: "Removes only Etch's own entries from every agent. It asks before deleting your memory and keeps it by default.",
      commands: [{ command: "etch uninstall" }],
    },
  ],
};
