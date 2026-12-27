import type { DocumentationSection } from "@/content/documentation/types";

export const PRIVACY_SECTION: DocumentationSection = {
  id: "privacy",
  title: "Privacy",
  blocks: [
    { text: "Etch has no network access. Your agent can still send what it reads from memory to its own model." },
    { text: "Common secret patterns and <private> blocks are redacted before anything is written. It will not catch every secret." },
  ],
};
