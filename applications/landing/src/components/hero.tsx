import Image from "next/image";
import type { ReactNode } from "react";

import islandOfTheDead from "@/assets/artwork/island-of-the-dead.jpg";
import { InstallCommand } from "@/components/install-command";
import { readBarText } from "@/benchmark/summary";

export function Hero(): ReactNode {
  return (
    <section className="relative">
      <div className="relative z-10 mx-auto max-w-6xl px-5 pt-8 sm:px-8 sm:pt-10">
        <h1 className="font-display text-[clamp(2.75rem,7.6vw,6rem)] leading-[0.95] font-semibold tracking-[-0.03em]">
          The fastest memory for coding agents.
        </h1>
        <div className="mt-6 max-w-[54rem] space-y-6">
          <p className="max-w-2xl text-lg leading-relaxed text-ash">
            Etch records every session, keeps only what matters and hands it to the next one. Its hook takes {readBarText("promptHook", "Etch")} per
            prompt. One small binary, no daemon, no network.
          </p>
          <InstallCommand />
        </div>
      </div>

      <div className="relative -mt-6 h-[320px] sm:-mt-16 sm:h-[480px] lg:-mt-28 lg:h-[34rem]">
        <Image
          src={islandOfTheDead}
          alt="Arnold Böcklin's Island of the Dead: a boat carries a white figure across black water toward an island of cypresses."
          priority
          quality={75}
          sizes="(max-width: 640px) 560px, 100vw"
          className="h-full w-full object-cover object-[43%_90%]"
        />
        <div aria-hidden="true" className="absolute inset-0 bg-[linear-gradient(to_bottom,var(--color-night),transparent_28%,transparent_85%,var(--color-night))]" />
      </div>
    </section>
  );
}
