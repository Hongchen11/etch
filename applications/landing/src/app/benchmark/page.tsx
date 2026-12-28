import type { Metadata } from "next";
import type { ReactNode } from "react";

import { ClosestTable } from "@/components/benchmark/closest-table";
import { MeasureGroups } from "@/components/benchmark/measure-groups";
import { MorphText } from "@/components/motion/morph-text";
import { RevealGroup } from "@/components/motion/reveal-group";
import { TextLink } from "@/components/ui/text-link";
import { MEASUREMENT, UNMEASURED_TOOLS } from "@/benchmark/summary";
import { BENCHMARK_README_URL } from "@/content/site";

export const metadata: Metadata = {
  title: "Benchmark",
  description: "Latency, memory, installed size, tokens and recall of Etch next to other memory tools, including where they beat it.",
  alternates: { canonical: "/benchmark" },
};

export default function BenchmarkPage(): ReactNode {
  return (
    <main className="mx-auto max-w-5xl px-6 pb-28 sm:px-12">
      <header className="py-24 sm:py-32">
        <h1 className="font-display text-[56px] leading-none sm:text-[84px]">
          <MorphText text="Benchmark" isByLetter />
        </h1>
        <p className="mt-6 max-w-md leading-relaxed text-ash">
          <MorphText text={`Every tool on the same machine with the same inputs, ${MEASUREMENT.date}.`} startOrder={5} />
        </p>
      </header>

      <section aria-label="Measures, every tool">
        <MeasureGroups />
      </section>

      <section aria-labelledby="closest-title" className="py-28 sm:py-40">
        <RevealGroup>
          <h2 id="closest-title" className="mb-12 font-display text-[36px] leading-tight sm:text-[48px]">
            <MorphText text="Side by side." />
          </h2>
          <div className="morph">
            <ClosestTable />
          </div>
        </RevealGroup>
      </section>

      <details className="group rounded-2xl border border-bone/10 px-5">
        <summary className="flex min-h-14 cursor-pointer list-none items-center justify-between gap-4 text-sm">
          What is not on this page
          <span aria-hidden="true" className="text-xl text-ash transition-[rotate] duration-300 group-open:rotate-45">
            +
          </span>
        </summary>
        <p className="pb-5 text-xs leading-relaxed text-ash">
          {UNMEASURED_TOOLS.length} more tools need an account or an API key, so they were not measured. Versions, method, raw results and every case where another tool beats Etch are in{" "}
          <TextLink href={BENCHMARK_README_URL}>the benchmark README</TextLink>.
        </p>
      </details>
    </main>
  );
}
