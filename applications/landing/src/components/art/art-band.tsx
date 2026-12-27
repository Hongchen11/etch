import Image from "next/image";
import type { ReactNode } from "react";

import { Reveal } from "@/components/motion/reveal";
import type { Artwork } from "@/content/artwork";

type ArtBandProperties = {
  artwork: Artwork;
};

export function ArtBand(properties: ArtBandProperties): ReactNode {
  return (
    <Reveal>
      <div className="dissolve relative h-52 overflow-clip sm:h-80 lg:h-96">
        <Image
          src={properties.artwork.image}
          alt={properties.artwork.alt}
          fill
          quality={92}
          sizes="(max-width: 640px) 620px, 1140px"
          className="drift object-cover"
        />
      </div>
    </Reveal>
  );
}
