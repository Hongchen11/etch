import type { ReactNode } from "react";

import { ComparisonSection } from "@/components/benchmark/comparison-section";
import { Closing } from "@/components/closing/closing";
import { Hero } from "@/components/hero/hero";
import { StorySection } from "@/components/memory/story-section";

export default function HomePage(): ReactNode {
  return (
    <main>
      <Hero />
      <StorySection />
      <ComparisonSection />
      <Closing />
    </main>
  );
}
