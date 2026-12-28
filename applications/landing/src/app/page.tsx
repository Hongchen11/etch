import type { ReactNode } from "react";

import { ArtBand } from "@/components/art/art-band";
import { LossesSection } from "@/components/benchmark/losses-section";
import { WeightSection } from "@/components/benchmark/weight-section";
import { Closing } from "@/components/closing/closing";
import { Hero } from "@/components/hero/hero";
import { FIRST_LIGHT } from "@/content/artwork";

export default function HomePage(): ReactNode {
  return (
    <main>
      <Hero />
      <WeightSection />
      <LossesSection />
      <ArtBand artwork={FIRST_LIGHT} />
      <Closing />
    </main>
  );
}
