"use client";

import { HaloStory, type HaloStoryImage } from "./halo-story";

/**
 * 28 nature pictures: landscapes from Unsplash (two crops of most photos) and two green hill photos
 * from Vraj's media folder, 420px WebP, about 400KB for all of them (public/halo-story). Lazy loaded.
 */
export const DEMO_IMAGES: HaloStoryImage[] = [
  { src: "/halo-story/01.webp", alt: "A wooden boat on a turquoise lake between tall mountains" },
  { src: "/halo-story/02.webp", alt: "The soft curve of a sand dune in warm light" },
  { src: "/halo-story/03.webp", alt: "Jagged mountain peaks above a green valley" },
  { src: "/halo-story/04.webp", alt: "A lone paddler on a misty lake" },
  { src: "/halo-story/05.webp", alt: "Hot air balloons drifting over a valley at sunrise" },
  { src: "/halo-story/06.webp", alt: "A river winding between green karst hills" },
  { src: "/halo-story/07.webp", alt: "A small figure on top of a green hill under a blue sky" },
  { src: "/halo-story/08.webp", alt: "A person standing on a salt flat that mirrors the sky" },
  { src: "/halo-story/09.webp", alt: "A straight desert road running toward the mountains" },
  { src: "/halo-story/10.webp", alt: "Wooden houses in a green alpine valley" },
  { src: "/halo-story/11.webp", alt: "Mountain ruins rising out of the clouds" },
  { src: "/halo-story/12.webp", alt: "Two figures walking across a white salt flat" },
  { src: "/halo-story/13.webp", alt: "Waves washing onto a beach below a cliff" },
  { src: "/halo-story/14.webp", alt: "Golden light over misty rocky hills" },
  { src: "/halo-story/15.webp", alt: "Turquoise water under steep green mountains" },
  { src: "/halo-story/16.webp", alt: "Sand dune ridges glowing at sunset" },
  { src: "/halo-story/17.webp", alt: "Rocky peaks catching the last light" },
  { src: "/halo-story/18.webp", alt: "Still water fading into morning mist" },
  { src: "/halo-story/19.webp", alt: "A rocky valley glowing at sunrise" },
  { src: "/halo-story/20.webp", alt: "Misty karst hills along a river" },
  { src: "/halo-story/21.webp", alt: "A mirror-like salt flat under soft clouds" },
  { src: "/halo-story/22.webp", alt: "A green hill under a wide sky with soft clouds" },
  { src: "/halo-story/23.webp", alt: "Desert plains stretching toward blue mountains" },
  { src: "/halo-story/24.webp", alt: "Green alpine slopes under tall peaks" },
  { src: "/halo-story/25.webp", alt: "Green mountains wrapped in clouds" },
  { src: "/halo-story/26.webp", alt: "Two small figures far apart on white ground" },
  { src: "/halo-story/27.webp", alt: "Waves rolling in under an evening sky" },
  { src: "/halo-story/28.webp", alt: "A hilltop rock above a misty valley" },
];

/** The three big pictures at the end: mountains, a lake and a dune, cropped tall. WebP. */
export const DEMO_FINALE: HaloStoryImage[] = [
  { src: "/halo-story/finale-1.webp", alt: "Jagged mountain peaks above a winding valley road" },
  { src: "/halo-story/finale-2.webp", alt: "A wooden boat on a turquoise mountain lake" },
  { src: "/halo-story/finale-3.webp", alt: "A sand dune glowing in warm evening light" },
];

/** One line per scene, about Impeccable UI itself. */
export const DEMO_LINES = [
  "Every day, the web gets more screens,",
  "made faster than ever before.",
  "Pages pile up, one after another,",
  "but few of them feel alive.",
  "We make the parts that do.",
  "Let's make something for Humans once again.",
];

/** The preview: the whole story in its own scroll box. Scroll inside it. */
export function HaloStoryDemo() {
  return (
    <div className="card overflow-hidden rounded-2xl">
      <HaloStory
        images={DEMO_IMAGES}
        finale={DEMO_FINALE}
        lines={DEMO_LINES}
        height="min(600px, 78svh)"
        aria-label="Impeccable UI, told in pictures"
      />
    </div>
  );
}
