import type { DocumentationBlock } from "@/content/documentation/model/types";

export function heading(text: string): DocumentationBlock {
  return { kind: "heading", text };
}

export function paragraph(text: string): DocumentationBlock {
  return { kind: "paragraph", text };
}

export function code(text: string): DocumentationBlock {
  return { kind: "code", text };
}

export function table(rows: [string, string][]): DocumentationBlock {
  return { kind: "table", rows };
}
