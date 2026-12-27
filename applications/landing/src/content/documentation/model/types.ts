export type DocumentationBlock =
  | { kind: "heading"; text: string }
  | { kind: "paragraph"; text: string }
  | { kind: "code"; text: string }
  | { kind: "table"; rows: [string, string][] };

export type DocumentationPage = {
  slug: string;
  title: string;
  lead: string;
  blocks: DocumentationBlock[];
};

export type DocumentationGroup = {
  title: string;
  pages: DocumentationPage[];
};
