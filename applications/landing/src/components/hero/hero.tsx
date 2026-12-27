import type { ReactNode } from "react";

import { HeroArtwork } from "@/components/hero/hero-artwork";
import { HeroStats } from "@/components/hero/hero-stats";
import { Entrance } from "@/components/motion/entrance";
import { InstallCommand } from "@/components/ui/install-command";
import { HERO_LEAD, HERO_TITLE } from "@/content/hero";

export function Hero(): ReactNode {
  return (
    <section aria-labelledby="hero-title">
      <div className="px-6 pt-20 pb-16 sm:px-12 sm:pt-28">
        <Entrance delayInMilliseconds={80}>
          <h1 id="hero-title" className="max-w-md font-display text-[32px] leading-[1.1] font-semibold tracking-tight sm:text-[40px]">
            {HERO_TITLE}
          </h1>
        </Entrance>
        <Entrance delayInMilliseconds={180}>
          <p className="mt-4 text-sm leading-relaxed text-ash">{HERO_LEAD}</p>
        </Entrance>
        <Entrance delayInMilliseconds={280} className="mt-10">
          <InstallCommand />
        </Entrance>
      </div>
      <Entrance delayInMilliseconds={380}>
        <HeroArtwork />
      </Entrance>
      <HeroStats />
    </section>
  );
}
