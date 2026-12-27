import Image from "next/image";
import type { ReactNode } from "react";

import islandOfTheDead from "@/assets/artwork/island-of-the-dead.jpg";

export function HeroArtwork(): ReactNode {
  return (
    <div className="relative h-60 sm:h-96">
      <Image
        src={islandOfTheDead}
        alt="Arnold Böcklin's Island of the Dead: a boat carries a white figure across black water toward an island of cypresses."
        priority
        quality={75}
        fill
        sizes="(max-width: 768px) 100vw, 766px"
        className="object-cover object-[45%_70%] brightness-110"
      />
      <div aria-hidden="true" className="absolute inset-0 bg-[linear-gradient(to_bottom,var(--color-night),transparent_30%,transparent_80%,var(--color-night))]" />
    </div>
  );
}
