import Image from "next/image";
import type { ReactNode } from "react";

import islandOfTheDead from "@/assets/artwork/island-of-the-dead.jpg";
import { HERO_ARTWORK_ALT } from "@/content/hero";

export function HeroArtwork(): ReactNode {
  return (
    <div className="dissolve relative h-56 overflow-clip sm:h-80">
      <Image
        src={islandOfTheDead}
        alt={HERO_ARTWORK_ALT}
        preload
        fetchPriority="high"
        quality={92}
        fill
        sizes="(max-width: 640px) 520px, 1140px"
        className="drift object-cover object-[50%_70%]"
      />
    </div>
  );
}
