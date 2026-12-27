"use client";

import { SatelliteGallery, type SatelliteImage } from "./satellite-gallery";

/** Nine pictures Vraj picked, cropped to the tall shape and saved as small WebP files. */
export const DEMO_IMAGES: SatelliteImage[] = [
  { src: "/satellite-gallery/jellyfish.webp", alt: "A coral jellyfish glowing in dark blue water" },
  { src: "/satellite-gallery/bloom.webp", alt: "A soft coral flower on a cream background" },
  { src: "/satellite-gallery/boat.webp", alt: "A small wooden boat on teal water, seen from above" },
  { src: "/satellite-gallery/swallow.webp", alt: "A black swallow in flight against orange" },
  { src: "/satellite-gallery/petals.webp", alt: "Three glass petals on a lilac background" },
  { src: "/satellite-gallery/hill.webp", alt: "An empty chair on a round green hill" },
  { src: "/satellite-gallery/egrets.webp", alt: "Three white egrets on a bare branch at sunset" },
  { src: "/satellite-gallery/dunes.webp", alt: "A tiny figure walking across violet dunes" },
  { src: "/satellite-gallery/statue.webp", alt: "A marble statue with a cloth over its eyes" },
];

/** The preview: the pile waits in the middle of the card and opens under the pointer. */
export function SatelliteGalleryDemo() {
  return (
    <div className="card rounded-2xl">
      <SatelliteGallery images={DEMO_IMAGES} height="clamp(460px, 72cqi, 620px)" aria-label="Impeccable pictures" />
    </div>
  );
}
