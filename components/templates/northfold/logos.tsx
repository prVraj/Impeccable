"use client";

/**
 * PLACEHOLDER logos: six made-up marks with lorem words, drawn here. Swap them for real client
 * logos before you use this page. They rise in 8px one by one, 70ms apart.
 */

import type { CSSProperties, ReactNode } from "react";
import { Reveal } from "./reveal";

type Mark = { name: string; svg: ReactNode };

/* Simple geometric marks, 24px, drawn in currentColor. */
export const MARKS: Mark[] = [
  { name: "Loremcorp", svg: <><circle cx="12" cy="12" r="9" /><circle cx="12" cy="12" r="4" fill="currentColor" stroke="none" /></> },
  { name: "Ipsum Group", svg: <><rect x="3" y="3" width="8" height="8" rx="2" /><rect x="13" y="13" width="8" height="8" rx="2" /><rect x="13" y="3" width="8" height="8" rx="4" fill="currentColor" stroke="none" /></> },
  { name: "Dolor Labs", svg: <><path d="M12 3 21 19H3Z" /><path d="M12 10 16 17H8Z" fill="currentColor" stroke="none" /></> },
  { name: "Sitwell", svg: <><path d="M4 18c4-8 12-8 16 0" /><path d="M7 11c3-5 7-5 10 0" /><circle cx="12" cy="18" r="2" fill="currentColor" stroke="none" /></> },
  { name: "Ametrix", svg: <><path d="M4 4h7v7H4zM13 13h7v7h-7z" /><path d="M13 4l7 7M4 20l7-7" /></> },
  { name: "Consecta", svg: <><path d="M12 3v18M3 12h18" /><circle cx="12" cy="12" r="5" /></> },
];

export function LogoMark({ i, size = 24 }: { i: number; size?: number }) {
  return (
    <svg viewBox="0 0 24 24" width={size} height={size} fill="none" stroke="currentColor" strokeWidth={1.6} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      {MARKS[i % MARKS.length].svg}
    </svg>
  );
}

export function Logos() {
  return (
    <section className="nf-logos" aria-labelledby="nf-logos-cap">
      <Reveal className="nf-frame">
        <p id="nf-logos-cap" className="nf-small nf-logos-cap nf-fade">
          Trusted by product teams at companies like these
        </p>
        <ul className="nf-logos-row">
          {MARKS.map((m, i) => (
            <li key={m.name} className="nf-logo-item nf-rise8" style={{ "--d": `${120 + i * 70}ms` } as CSSProperties}>
              <LogoMark i={i} />
              <span>{m.name}</span>
            </li>
          ))}
        </ul>
      </Reveal>
    </section>
  );
}
