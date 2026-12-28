import type { ReactNode } from "react";

import { StripChart } from "@/components/charts/strip-chart";
import { MorphText } from "@/components/motion/morph-text";
import { RevealGroup } from "@/components/motion/reveal-group";
import { TextLink } from "@/components/ui/text-link";
import { COMPARED_TOOLS, ETCH, MEASUREMENT } from "@/benchmark/summary";
import { HOME_MEASURES } from "@/content/measures";

const OTHER_TOOL_COUNT = COMPARED_TOOLS.filter((tool) => !tool.startsWith(ETCH)).length;

export function ComparisonSection(): ReactNode {
  return (
    <section aria-labelledby="comparison-title" className="mx-auto max-w-5xl px-6 py-28 sm:px-12 sm:py-44">
      <RevealGroup>
        <h2 id="comparison-title" className="font-display text-[36px] leading-tight sm:text-[52px]">
          <MorphText text={`Measured against ${OTHER_TOOL_COUNT} others.`} />
        </h2>
        <p className="mt-4 mb-14 max-w-md text-base leading-relaxed text-ash">
          <MorphText text="Including the places where Etch loses." startOrder={5} />
        </p>
      </RevealGroup>
      <StripChart measures={HOME_MEASURES} />
      <RevealGroup>
        <p className="morph border-t border-line pt-6 text-xs leading-relaxed text-ash">
          Measured {MEASUREMENT.date} on one machine. <TextLink href="/benchmark">See the full benchmark</TextLink>
        </p>
      </RevealGroup>
    </section>
  );
}
