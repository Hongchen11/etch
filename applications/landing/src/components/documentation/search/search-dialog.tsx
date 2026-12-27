"use client";

import { useRouter } from "next/navigation";
import { useCallback, useRef, useState, type KeyboardEvent, type ReactNode } from "react";

import { SearchResults } from "@/components/documentation/search/search-results";
import { useSearchShortcut } from "@/components/documentation/search/use-search-shortcut";
import { findEntries, type SearchEntry } from "@/content/documentation/model/search";

type SearchDialogProperties = {
  entries: SearchEntry[];
};

export function SearchDialog(properties: SearchDialogProperties): ReactNode {
  const dialogReference = useRef<HTMLDialogElement>(null);
  const router = useRouter();
  const [query, setQuery] = useState("");
  const [activePosition, setActivePosition] = useState(0);
  const matches = findEntries(properties.entries, query);

  const openSearch = useCallback(() => {
    if (!dialogReference.current?.open) dialogReference.current?.showModal();
  }, []);

  useSearchShortcut(openSearch);

  function openEntry(entry: SearchEntry): void {
    dialogReference.current?.close();
    router.push(entry.href);
  }

  function handleKey(event: KeyboardEvent): void {
    const step = event.key === "ArrowDown" ? 1 : event.key === "ArrowUp" ? -1 : 0;
    const active = matches[activePosition];

    if (event.key === "Enter" && active) openEntry(active);

    if (step === 0 || matches.length === 0) return;

    event.preventDefault();
    setActivePosition((activePosition + step + matches.length) % matches.length);
  }

  return (
    <>
      <button
        type="button"
        onClick={openSearch}
        aria-keyshortcuts="Control+K Meta+K /"
        className="flex flex-1 cursor-pointer items-center justify-between gap-2 rounded-md bg-surface px-3 py-2 text-[13px] text-ash hover:text-bone"
      >
        Search
        <kbd className="font-mono text-[10px]">Ctrl K</kbd>
      </button>
      <dialog
        ref={dialogReference}
        aria-label="Search the documentation"
        onClick={(event) => event.target === dialogReference.current && dialogReference.current?.close()}
        className="palette mx-auto mt-[12vh] w-[min(34rem,calc(100%-2rem))] rounded-2xl border border-bone/8 bg-surface p-0 text-bone"
      >
        <input
          autoFocus
          type="search"
          value={query}
          onChange={(event) => {
            setQuery(event.target.value);
            setActivePosition(0);
          }}
          onKeyDown={handleKey}
          role="combobox"
          aria-expanded="true"
          aria-controls="search-results"
          aria-activedescendant={matches[activePosition] ? `search-result-${activePosition}` : undefined}
          aria-label="Search the documentation"
          placeholder="Search the documentation"
          className="w-full border-b border-line bg-transparent px-5 py-4 text-[15px] outline-none placeholder:text-ash"
        />
        <SearchResults entries={matches} activePosition={activePosition} onPoint={setActivePosition} onOpen={openEntry} />
      </dialog>
    </>
  );
}
