import type { StaticImageData } from "next/image";

import creationOfLight from "@/assets/artwork/martin-creation-of-light.jpg";

export type Artwork = {
  image: StaticImageData;
  alt: string;
};

export const FIRST_LIGHT: Artwork = {
  image: creationOfLight,
  alt: "John Martin, The Creation of Light: a figure in a vast cloud, lit by a shaft from a pale orb.",
};
