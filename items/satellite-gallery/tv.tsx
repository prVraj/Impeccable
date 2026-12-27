"use client";

import { useEffect, useState } from "react";
import { Screen } from "@/components/site/tv-screen";
import { SatelliteGallery } from "./satellite-gallery";
import { DEMO_IMAGES } from "./demo";

const OPEN_AFTER = 650;
const SWAP_EVERY = 3600;

/** On the tube nobody points at it, so the pile opens by itself and a new picture flies in now and then. */
export default function SatelliteGalleryChannel() {
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(0);
  useEffect(() => {
    const first = setTimeout(() => setOpen(true), OPEN_AFTER);
    const next = setInterval(() => setActive((i) => (i + 4) % DEMO_IMAGES.length), SWAP_EVERY);
    return () => {
      clearTimeout(first);
      clearInterval(next);
    };
  }, []);
  return (
    <Screen>
      <SatelliteGallery images={DEMO_IMAGES} open={open} active={active} radius={6} height="100%" aria-label="Impeccable pictures" />
    </Screen>
  );
}
