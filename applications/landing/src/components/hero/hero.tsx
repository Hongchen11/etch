import Image from "next/image";
import type { ReactNode } from "react";

import islandOfTheDead from "@/assets/artwork/island-of-the-dead.jpg";
import { AgentPrompt } from "@/components/install/agent-prompt";
import { InstallCommand } from "@/components/install/install-command";
import { MorphText, orderStyle } from "@/components/motion/morph-text";
import { HERO_ARTWORK_ALT, HERO_CAPTION, HERO_LEAD, HERO_TITLE } from "@/content/hero";

export function Hero(): ReactNode {
  return (
    <section aria-labelledby="hero-title" className="relative -mt-20 flex min-h-svh flex-col items-center justify-center px-6 pt-28 pb-20 text-center">
      <div className="absolute inset-0 -z-10 overflow-clip">
        <Image src={islandOfTheDead} alt={HERO_ARTWORK_ALT} fill preload fetchPriority="high" quality={92} sizes="(max-width: 640px) 1500px, 100vw" className="object-cover object-[36%_60%] sm:object-[50%_60%]" />
        <div aria-hidden="true" className="hero-shade absolute inset-0" />
      </div>
      <h1 id="hero-title" className="max-w-3xl font-display text-[46px] leading-[1.02] sm:text-[76px]">
        <MorphText text={HERO_TITLE} isByLetter />
      </h1>
      <p className="mt-6 max-w-md text-base leading-relaxed text-bone/80">
        <MorphText text={HERO_LEAD} startOrder={12} />
      </p>
      <div className="morph mt-10 flex flex-col items-center gap-3 sm:flex-row" style={orderStyle(22)}>
        <InstallCommand />
        <AgentPrompt />
      </div>
      <p className="morph mt-8 text-xs text-bone/60" style={orderStyle(28)}>
        {HERO_CAPTION}
      </p>
    </section>
  );
}
