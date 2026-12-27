import type { ReactNode } from "react";

import { HeroArtwork } from "@/components/hero/hero-artwork";
import { HeroStats } from "@/components/hero/hero-stats";
import { InstallCommand } from "@/components/install/install-command";
import { Entrance } from "@/components/motion/entrance";
import { HERO_LEAD, HERO_TITLE } from "@/content/hero";

export function Hero(): ReactNode {
  return (
    <section aria-labelledby="hero-title">
      <div className="flex flex-col items-center px-6 pt-20 pb-4 text-center sm:pt-28">
        <Entrance delayInMilliseconds={80}>
          <h1 id="hero-title" className="max-w-xl font-display text-[42px] leading-[1.02] sm:text-[64px]">
            {HERO_TITLE}
          </h1>
        </Entrance>
        <Entrance delayInMilliseconds={180}>
          <p className="mt-4 text-sm leading-relaxed text-ash">{HERO_LEAD}</p>
        </Entrance>
        <Entrance delayInMilliseconds={280} className="mt-8 w-full max-w-sm">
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
