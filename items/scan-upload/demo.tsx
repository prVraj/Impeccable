"use client";

import { useState } from "react";
import { ScanUpload } from "./scan-upload";

/** Something to scan without picking a file. */
const SAMPLES = [
  { src: "/scan-upload/cola.webp", alt: "Curly hair, a red shirt and an iced cola under a blue sky" },
  { src: "/scan-upload/desert-homes.webp", alt: "Three rounded homes glowing in the desert at sunset" },
  { src: "/scan-upload/crescent.webp", alt: "Someone sitting on a dune under a crescent moon" },
];

/** The preview: it scans the first sample by itself, then it is yours. */
export function ScanUploadDemo() {
  const [pick, setPick] = useState({ index: 0, turn: 1 });
  const sample = SAMPLES[pick.index];
  return (
    <div className="card flex flex-col items-center justify-center gap-5 rounded-2xl px-5 py-8 text-[var(--fg)] @min-[40rem]:py-10">
      {/* The number after # makes the same sample a new picture, so it can be scanned twice. */}
      <ScanUpload src={`${sample.src}#${pick.turn}`} alt={sample.alt} />
      <div className="flex items-center gap-3">
        <span className="text-label-13 text-[var(--muted)]">Or try one</span>
        <div className="flex gap-2">
          {SAMPLES.map((s, index) => (
            <button
              key={s.src}
              type="button"
              aria-label={`Scan: ${s.alt}`}
              onClick={() => setPick((p) => ({ index, turn: p.turn + 1 }))}
              className="card press size-10 rounded-xl p-[3px] outline-none focus-visible:ring-2 focus-visible:ring-[var(--fg)]"
            >
              {/* eslint-disable-next-line @next/next/no-img-element -- a small local sample */}
              <img src={s.src} alt="" draggable={false} className="size-full rounded-[9px] object-cover" />
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
