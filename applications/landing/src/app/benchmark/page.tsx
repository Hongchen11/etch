import type { Metadata } from "next";
import type { ReactNode } from "react";

import { ClosestTable } from "@/components/benchmark/closest-table";
import { MeasureGroups } from "@/components/benchmark/measure-groups";
import { FaqSection } from "@/components/faq/faq-section";
import { MorphText } from "@/components/motion/morph-text";
import { RevealGroup } from "@/components/motion/reveal-group";
import { MEASUREMENT } from "@/benchmark/summary";
import { BENCHMARK_QUESTIONS } from "@/content/faq";

export const metadata: Metadata = {
  title: "Benchmark",
  description: "How Etch compares with other memory tools on speed and size and tokens and recall including where they beat it.",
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

      <FaqSection entries={BENCHMARK_QUESTIONS} />
    </main>
  );
}
