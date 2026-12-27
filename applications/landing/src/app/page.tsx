import type { ReactNode } from "react";

import { Agents } from "@/components/agents";
import { Hero } from "@/components/hero";
import { HookSection } from "@/components/hook-section";
import { HowItWorks } from "@/components/how-it-works";
import { LatencySection } from "@/components/latency-section";
import { Privacy } from "@/components/privacy";
import { StillAhead } from "@/components/still-ahead";

export default function HomePage(): ReactNode {
  return (
    <main>
      <Hero />
      <HookSection />
      <LatencySection />
      <HowItWorks />
      <Privacy />
      <Agents />
      <StillAhead />
    </main>
  );
}
