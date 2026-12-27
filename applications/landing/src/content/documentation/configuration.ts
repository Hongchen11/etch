import type { DocumentationSection } from "@/content/documentation/types";

export const CONFIGURATION_SECTION: DocumentationSection = {
  id: "configuration",
  title: "Configuration",
  blocks: [
    {
      heading: "Database path",
      text: "The first one set wins: the --database flag, ETCH_DATABASE, a database line in ~/.etch/config, then ~/.etch/etch.db.",
    },
    { heading: "Project scope", text: "scope = project keeps the memory in .etch/etch.db at the git root." },
    { heading: "Session index", text: "context_budget sets its size in tokens. The default is 500." },
    { heading: "Journals", text: "retention_days sets how long session journals are kept. The default is 7." },
  ],
};
