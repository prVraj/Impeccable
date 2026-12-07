"use client";

import type { CSSProperties } from "react";
import { Band, Intro } from "./parts";
import { Reveal } from "./reveal";

const STEPS = [
  { title: "Pick a piece", text: "Browse the library and open any piece you like." },
  { title: "Copy one prompt", text: "Copy its Install prompt, or its Blend prompt." },
  { title: "Paste it in", text: "Paste it into your agent. It does the rest." },
];

/**
 * Three steps in one row (stacked on phones), each in a badge-like box (hairline frame, corner
 * squares). When the row is seen, each step's text rises in, one after another (slow in).
 */
export function How() {
  return (
    <section className="lp-sec" aria-labelledby="lp-how">
      <Intro id="lp-how" badge="How it works" title="From idea to installed in a minute" />
      <Band>
        <Reveal as="ol" className="lp-steps">
          {STEPS.map((s, i) => (
            <li key={s.title} className="lp-step" style={{ "--i": i } as CSSProperties}>
              <span className="lp-mono lp-step-num">{String(i + 1).padStart(2, "0")}</span>
              <h3 className="lp-h3">{s.title}</h3>
              <p className="lp-body">{s.text}</p>
            </li>
          ))}
        </Reveal>
      </Band>
      <i className="lp-railx" aria-hidden="true" />
    </section>
  );
}
