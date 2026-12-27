import { makeAnchor } from "@/content/documentation/model/anchor";
import { makePagePath } from "@/content/documentation/model/path";
import type { DocumentationBlock, DocumentationPage } from "@/content/documentation/model/types";

export type SearchEntry = {
  href: string;
  pageTitle: string;
  sectionTitle: string;
  text: string;
};

const RESULT_LIMIT = 8;

function readPlainText(block: DocumentationBlock): string {
  const text = block.kind === "table" ? block.rows.map((row) => row.join(": ")).join(". ") : block.text;

  return text.replace(/\[([^\]]+)\]\([^)]+\)/g, "$1").replaceAll("`", "");
}

function buildPageEntries(page: DocumentationPage): SearchEntry[] {
  const path = makePagePath(page.slug);
  const opening: SearchEntry = { href: path, pageTitle: page.title, sectionTitle: "", text: page.lead };
  const entries = [opening];

  for (const block of page.blocks) {
    if (block.kind === "heading") {
      entries.push({ href: `${path}#${makeAnchor(block.text)}`, pageTitle: page.title, sectionTitle: block.text, text: "" });
    } else {
      const current = entries[entries.length - 1] ?? opening;
      current.text = `${current.text} ${readPlainText(block)}`;
    }
  }

  return entries;
}

export function buildSearchEntries(pages: DocumentationPage[]): SearchEntry[] {
  return pages.flatMap(buildPageEntries);
}

function scoreEntry(entry: SearchEntry, terms: string[]): number {
  const title = entry.pageTitle.toLowerCase();
  const section = entry.sectionTitle.toLowerCase();
  const text = entry.text.toLowerCase();
  const scores = terms.map((term) => (title.includes(term) ? 4 : 0) + (section.includes(term) ? 2 : 0) + (text.includes(term) ? 1 : 0));

  return scores.includes(0) ? 0 : scores.reduce((total, score) => total + score, 0);
}

export function findEntries(entries: SearchEntry[], query: string): SearchEntry[] {
  const terms = query.toLowerCase().split(/\s+/).filter(Boolean);

  if (terms.length === 0) return entries.filter((entry) => !entry.sectionTitle).slice(0, RESULT_LIMIT);

  return entries
    .map((entry) => ({ entry, score: scoreEntry(entry, terms) }))
    .filter((match) => match.score > 0)
    .sort((left, right) => right.score - left.score)
    .slice(0, RESULT_LIMIT)
    .map((match) => match.entry);
}
