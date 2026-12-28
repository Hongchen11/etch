"use client";

import { useState, type ReactNode } from "react";

import { InjectedBlock } from "@/components/memory/injected-block";
import { KeptMemories } from "@/components/memory/kept-memories";
import { RecordedEvents } from "@/components/memory/recorded-events";
import { MorphText, orderStyle } from "@/components/motion/morph-text";
import { RevealGroup } from "@/components/motion/reveal-group";
import { STORY_LEAD, STORY_STEPS, STORY_TITLE } from "@/content/story";

const PANELS = [RecordedEvents, KeptMemories, InjectedBlock];

export function StorySection(): ReactNode {
  const [replayCount, setReplayCount] = useState(0);

  return (
    <section aria-labelledby="story-title" className="mx-auto max-w-6xl px-6 py-28 sm:px-12 sm:py-44">
      <RevealGroup>
        <h2 id="story-title" className="font-display text-[36px] leading-tight sm:text-[52px]">
          <MorphText text={STORY_TITLE} />
        </h2>
        <p className="mt-4 max-w-md leading-relaxed text-ash">
          <MorphText text={STORY_LEAD} startOrder={4} />
        </p>
        <ol key={replayCount} data-replay={replayCount > 0 ? "" : undefined} className="mt-16 grid gap-x-6 gap-y-5 lg:grid-cols-3 lg:grid-rows-[auto_auto_1fr]">
          {STORY_STEPS.map((step, position) => {
            const Panel = PANELS[position];

            return (
              <li key={step.title} className="mb-10 grid gap-y-4 lg:row-span-3 lg:mb-0 lg:grid-rows-subgrid">
                <h3 className="morph font-display text-[26px] leading-none" style={orderStyle(6 + position * 12)}>
                  {step.title}
                </h3>
                <p className="morph text-sm text-ash" style={orderStyle(7 + position * 12)}>
                  {step.body}
                </p>
                <div className="rounded-2xl border border-bone/10 bg-surface p-4">
                  <Panel startOrder={9 + position * 12} />
                </div>
              </li>
            );
          })}
        </ol>
        <button type="button" onClick={() => setReplayCount(replayCount + 1)} className="mt-10 min-h-10 cursor-pointer rounded-full border border-bone/15 px-5 text-xs text-ash hover:border-bone/40 hover:text-bone motion-reduce:hidden">
          Replay
        </button>
      </RevealGroup>
    </section>
  );
}
