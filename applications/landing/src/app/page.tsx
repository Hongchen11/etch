import type { ReactNode } from "react";

import { Agents } from "@/components/agents/agents";
import { StillAhead } from "@/components/ahead/still-ahead";
import { BenchmarkSection } from "@/components/benchmark/benchmark-section";
import { Hero } from "@/components/hero/hero";
import { HookSection } from "@/components/hook/hook-section";
import { HowItWorks } from "@/components/how-it-works/how-it-works";
import { Privacy } from "@/components/privacy/privacy";

export default function HomePage(): ReactNode {
  return (
    <main>
      <Hero />
      <HookSection />
      <BenchmarkSection />
      <HowItWorks />
      <Privacy />
      <Agents />
      <StillAhead />
    </main>
  );
}
