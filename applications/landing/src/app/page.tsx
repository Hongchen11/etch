import type { ReactNode } from "react";

import { ComparisonSection } from "@/components/benchmark/comparison-section";
import { Closing } from "@/components/closing/closing";
import { FaqSection } from "@/components/faq/faq-section";
import { Hero } from "@/components/hero/hero";
import { StorySection } from "@/components/memory/story-section";
import { HOME_QUESTIONS } from "@/content/faq";

export default function HomePage(): ReactNode {
  return (
    <main>
      <Hero />
      <StorySection />
      <ComparisonSection />
      <Closing />
      <div className="mx-auto max-w-3xl px-6 pb-20 sm:px-12">
        <FaqSection entries={HOME_QUESTIONS} />
      </div>
    </main>
  );
}
