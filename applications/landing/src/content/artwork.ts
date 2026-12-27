import type { StaticImageData } from "next/image";

import eveOfDeluge from "@/assets/artwork/linnell-eve-of-deluge.jpg";
import pointJudith from "@/assets/artwork/heade-point-judith.jpg";
import creationOfLight from "@/assets/artwork/martin-creation-of-light.jpg";
import expulsion from "@/assets/artwork/martin-expulsion.jpg";

export type Artwork = {
  image: StaticImageData;
  alt: string;
};

export const MOONLIT_COAST: Artwork = {
  image: pointJudith,
  alt: "Martin Johnson Heade, Point Judith: a moon breaks through heavy clouds over a dark shore.",
};

export const FIRST_LIGHT: Artwork = {
  image: creationOfLight,
  alt: "John Martin, The Creation of Light: a figure in a vast cloud, lit by a shaft from a pale orb.",
};

export const EXPULSION: Artwork = {
  image: expulsion,
  alt: "John Martin, Adam and Eve Driven out of Paradise: two small figures leave through towering black cliffs.",
};

export const DELUGE: Artwork = {
  image: eveOfDeluge,
  alt: "John Linnell, The Eve of the Deluge: people watch a storm gather over a wide dark valley.",
};
