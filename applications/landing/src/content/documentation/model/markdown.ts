import type { DocumentationBlock, DocumentationPage } from "@/content/documentation/model/types";

function formatBlock(block: DocumentationBlock): string {
  if (block.kind === "heading") return `## ${block.text}`;

  if (block.kind === "code") return `\`\`\`sh\n${block.text}\n\`\`\``;

  if (block.kind === "table") return block.rows.map(([term, description]) => `- \`${term}\`: ${description}`).join("\n");

  return block.text;
}

export function formatAsMarkdown(page: DocumentationPage): string {
  return [`# ${page.title}`, page.lead, ...page.blocks.map(formatBlock)].join("\n\n");
}
