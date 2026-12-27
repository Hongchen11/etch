"use client";

import type { ReactNode } from "react";

import type { SearchEntry } from "@/content/documentation/model/search";

type SearchResultsProperties = {
  entries: SearchEntry[];
  activePosition: number;
  onPoint: (position: number) => void;
  onOpen: (entry: SearchEntry) => void;
};

export function SearchResults(properties: SearchResultsProperties): ReactNode {
  return (
    <ul id="search-results" role="listbox" aria-label="Results" className="max-h-[50vh] overflow-y-auto p-2">
      {properties.entries.length === 0 ? <li className="px-3 py-4 text-[13px] text-ash">Nothing found. Try a command name, like doctor.</li> : null}
      {properties.entries.map((entry, position) => (
        <li
          key={entry.href}
          id={`search-result-${position}`}
          role="option"
          aria-selected={position === properties.activePosition}
          onMouseMove={() => properties.onPoint(position)}
          onClick={() => properties.onOpen(entry)}
          className="cursor-pointer rounded-lg px-3 py-2.5 transition-colors aria-selected:bg-bone/7"
        >
          <p className="text-[13px]">
            {entry.pageTitle}
            {entry.sectionTitle ? <span className="text-ash">, {entry.sectionTitle}</span> : null}
          </p>
          <p className="truncate text-xs text-ash">{entry.text.trim()}</p>
        </li>
      ))}
    </ul>
  );
}
