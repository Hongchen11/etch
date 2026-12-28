import type { ReactNode } from "react";

import { HeroArtwork } from "@/components/hero/hero-artwork";
import { InstallCommand } from "@/components/install/install-command";
import { Entrance } from "@/components/motion/entrance";
import { RaceTerminal } from "@/components/terminal/race-terminal";
import { HERO_LEAD, HERO_TITLE } from "@/content/hero";

export function Hero(): ReactNode {
  return (
    <section aria-labelledby="hero-title">
      <div className="flex flex-col items-center px-5 pt-8 text-center sm:pt-10">
        <Entrance>
          <h1 id="hero-title" className="max-w-2xl font-display text-[40px] leading-[1.02] sm:text-[58px]">
            {HERO_TITLE}
          </h1>
        </Entrance>
        <Entrance delayInMilliseconds={150}>
          <p className="mt-4 max-w-lg text-sm leading-relaxed text-ash">{HERO_LEAD}</p>
        </Entrance>
        <Entrance delayInMilliseconds={300} className="mt-5">
          <InstallCommand />
        </Entrance>
      </div>
      <Entrance delayInMilliseconds={450}>
        <HeroArtwork />
        <div className="relative mx-auto -mt-20 max-w-3xl px-3 sm:-mt-52 sm:px-6">
          <RaceTerminal />
        </div>
      </Entrance>
    </section>
  );
}
