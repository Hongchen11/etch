import Image from "next/image";
import type { ReactNode } from "react";

import islandOfTheDead from "@/assets/artwork/island-of-the-dead.jpg";
import { HERO_ARTWORK_ALT } from "@/content/hero";

export function HeroArtwork(): ReactNode {
  return (
    <div className="dissolve relative h-60 overflow-clip sm:h-96 lg:h-[28rem]">
      <Image
        src={islandOfTheDead}
        alt={HERO_ARTWORK_ALT}
        preload
        fetchPriority="high"
        quality={88}
        fill
        sizes="(max-width: 1000px) 100vw, 1000px"
        className="drift object-cover object-[50%_70%]"
      />
    </div>
  );
}
