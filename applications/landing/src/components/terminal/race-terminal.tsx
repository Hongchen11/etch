"use client";

import type { ReactNode } from "react";

import { SegmentedControl } from "@/components/charts/segmented-control";
import { RaceRows } from "@/components/terminal/race-rows";
import { useSceneCycle } from "@/components/terminal/use-scene-cycle";
import { listMeasuredBars, listUnmeasuredLabels, MEASUREMENT } from "@/benchmark/summary";
import { RACE_SCENES, RACE_TITLE } from "@/content/race";

export function RaceTerminal(): ReactNode {
  const { position, isPlaying, canPlay, selectScene, togglePlaying } = useSceneCycle(RACE_SCENES.length);
  const scene = RACE_SCENES[position];
  const unmeasuredLabels = listUnmeasuredLabels(scene.metricId);

  return (
    <section aria-label={RACE_TITLE} className="overflow-clip rounded-xl border border-bone/10 bg-night/85 text-left shadow-2xl shadow-black/60 backdrop-blur-md">
      <div className="flex items-start justify-between gap-2 border-b border-line p-2">
        <SegmentedControl label="Measure" options={RACE_SCENES.map((candidate) => candidate.tab)} selectedPosition={position} onSelect={selectScene} />
        {canPlay ? (
          <button type="button" onClick={togglePlaying} className="min-h-9 shrink-0 cursor-pointer rounded-md px-2 text-xs text-ash hover:text-bone">
            {isPlaying ? "Pause" : "Play"}
          </button>
        ) : null}
      </div>
      <div key={scene.id} className="min-h-[25rem] p-4 font-mono text-[11px] leading-relaxed sm:min-h-[18.5rem] sm:p-5 sm:text-xs">
        <p className="text-bone">
          <span aria-hidden="true" className="mr-2 text-blood">
            $
          </span>
          {scene.command}
        </p>
        <p className="mt-1 mb-4 text-ash">
          # {scene.note}
          {scene.slowdown ? `, played ${scene.slowdown}x slower` : ""}
        </p>
        <RaceRows bars={listMeasuredBars(scene.metricId)} unit={scene.unit} slowdown={scene.slowdown} />
        {unmeasuredLabels.length > 0 ? (
          <p className="mt-4 text-ash">
            # {scene.missingLabel}: {unmeasuredLabels.join(", ")}
          </p>
        ) : null}
      </div>
      <p className="border-t border-line px-4 py-2.5 text-[11px] text-ash sm:px-5">
        Measured {MEASUREMENT.date} on {MEASUREMENT.machine.split(",")[0]}.
      </p>
    </section>
  );
}
