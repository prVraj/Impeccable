"use client";

/*
 * PLACEHOLDER LOGOS. These six marks and words are made up (lorem ipsum names, simple shapes drawn
 * here) and stand in until real logos arrive. Swap each entry in LOGOS for a real logo's SVG.
 */

import type { CSSProperties, ReactNode } from "react";
import { Cell } from "./parts";
import { Reveal } from "./reveal";

const LOGOS: { name: string; mark: ReactNode }[] = [
  {
    name: "Loremia",
    mark: (
      <g>
        <circle cx="10" cy="10" r="9" fill="none" stroke="currentColor" strokeWidth="2" />
        <circle cx="10" cy="10" r="3.5" fill="currentColor" />
      </g>
    ),
  },
  {
    name: "Ipsumly",
    mark: (
      <g fill="currentColor">
        <rect x="1" y="1" width="8" height="8" />
        <rect x="11" y="11" width="8" height="8" />
        <rect x="11" y="1" width="8" height="8" opacity="0.45" />
      </g>
    ),
  },
  {
    name: "Dolorix",
    mark: <path d="M10 1 19 18H1Z" fill="none" stroke="currentColor" strokeWidth="2" strokeLinejoin="round" />,
  },
  {
    name: "Sitara",
    mark: <path d="M10 1l2.6 6.4L19 10l-6.4 2.6L10 19l-2.6-6.4L1 10l6.4-2.6Z" fill="currentColor" />,
  },
  {
    name: "Ametic",
    mark: (
      <g fill="none" stroke="currentColor" strokeWidth="2">
        <path d="M1 14c3-8 6-8 9 0s6 8 9 0" />
        <path d="M1 6c3-5 6-5 9 0s6 5 9 0" opacity="0.45" />
      </g>
    ),
  },
  {
    name: "Consecta",
    mark: (
      <g fill="currentColor">
        <rect x="1" y="1" width="18" height="4" />
        <rect x="1" y="8" width="12" height="4" />
        <rect x="1" y="15" width="6" height="4" />
      </g>
    ),
  },
];

export function Logos() {
  return (
    <section className="lp-sec lp-logos" aria-label="Teams using Ember">
      <Reveal className="lp-frame">
        <p className="lp-body lp-logos-cap lp-rise">Loved by 100k+ humans at teams like these</p>
        <ul className="lp-grid lp-logos-grid">
          {LOGOS.map((l, i) => (
            <Cell as="li" key={l.name} className="lp-logo-cell" style={{ "--d": `${150 + i * 80}ms` } as CSSProperties}>
              <span className="lp-logo-item lp-rise" style={{ "--lp-rise": "8px" } as CSSProperties}>
                <svg viewBox="0 0 20 20" width="20" height="20" aria-hidden="true">
                  {l.mark}
                </svg>
                <span>{l.name}</span>
              </span>
            </Cell>
          ))}
        </ul>
      </Reveal>
      <i className="lp-railx" aria-hidden="true" />
    </section>
  );
}
