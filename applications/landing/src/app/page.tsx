import type { ReactNode } from "react";

import { Agents } from "@/components/agents/agents";
import { StillAhead } from "@/components/ahead/still-ahead";
import { ArtBand } from "@/components/art/art-band";
import { BenchmarkSection } from "@/components/benchmark/benchmark-section";
import { FlowSection } from "@/components/flow/flow-section";
import { Hero } from "@/components/hero/hero";
import { HowItWorks } from "@/components/how-it-works/how-it-works";
import { Network } from "@/components/network/network";
import { DELUGE, EXPULSION, FIRST_LIGHT, MOONLIT_COAST } from "@/content/artwork";

export default function HomePage(): ReactNode {
  return (
    <main>
      <Hero />
      <FlowSection />
      <ArtBand artwork={MOONLIT_COAST} />
      <BenchmarkSection />
      <HowItWorks />
      <ArtBand artwork={FIRST_LIGHT} />
      <Agents />
      <Network />
      <ArtBand artwork={EXPULSION} />
      <StillAhead />
      <ArtBand artwork={DELUGE} />
    </main>
  );
}
