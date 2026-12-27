import type { DocumentationSection } from "@/content/documentation/types";

export const TROUBLESHOOTING_SECTION: DocumentationSection = {
  id: "troubleshooting",
  title: "Troubleshooting",
  blocks: [
    {
      heading: "No memories appear",
      text: "Check which hooks are installed, where the database is and when the last event arrived.",
      commands: [{ command: "etch doctor" }],
    },
    { heading: "Hook errors", text: "Hooks always exit cleanly. Errors go to ~/.etch/errors.log." },
  ],
};
