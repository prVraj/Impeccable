"use client";

import type { CSSProperties } from "react";
import { Band, Intro } from "./parts";
import { Reveal } from "./reveal";

const STEPS = [
  { title: "Pick a piece", text: "Browse the library and open any piece you like." },
  { title: "Copy one prompt", text: "Copy its Install prompt, or its Blend prompt." },
  { title: "Paste it in", text: "Paste it into your agent. It installs and blends it." },
];

/**
 * Three steps in one row (stacked on phones), on one thin track. When the row is seen, the track
 * draws left to right and each step's square lights in ember as the track reaches it (slow in).
 */
export function How() {
  return (
    <section className="lp-sec" aria-labelledby="lp-how">
      <Intro id="lp-how" badge="How it works" title="From idea to installed in a minute" />
      <Band>
        <Reveal as="ol" className="lp-steps">
          {STEPS.map((s, i) => (
            <li key={s.title} className="lp-step" style={{ "--i": i } as CSSProperties}>
              <i className="lp-step-dot" aria-hidden="true" />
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
