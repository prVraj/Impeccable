"use client";

/**
 * Results: four numbers on the left, and behind the right half a rising curve that runs off to the
 * screen's right edge. When seen, the line draws from left to right and a fill of thin vertical
 * hatch lines comes in behind it at the same pace. The curve's left and bottom edges fade with a mask.
 */

import { useRef, type CSSProperties } from "react";
import { ChartLineData01Icon } from "./icons";
import { Intro, Section } from "./parts";
import { Reveal, useInView } from "./reveal";
import { Count } from "./count";

/* PLACEHOLDER numbers: replace with your own results. */
const STATS = [
  { from: "0.0×", to: "3.2×", label: "faster releases" },
  { from: "0%", to: "68%", label: "fewer support tickets" },
  { from: "0\u00a0wks", to: "11\u00a0wks", label: "average time to launch" },
  { from: "00.00%", to: "99.98%", label: "uptime after launch" },
];

/* The curve, in a 1000 × 600 box: flat on the left, rising faster toward the right. */
const W = 1000;
const H = 600;
const y = (x: number) => H - 24 - (H - 72) * Math.pow(x / W, 2.4);
const LINE = Array.from({ length: 101 }, (_, i) => {
  const x = (i / 100) * W;
  return `${i ? "L" : "M"}${x.toFixed(1)} ${y(x).toFixed(1)}`;
}).join(" ");
const HATCH = Array.from({ length: Math.floor(W / 9) + 1 }, (_, i) => i * 9);

export function Results() {
  const art = useRef<HTMLDivElement>(null);
  const seen = useInView(art);
  return (
    <Section id="results" className="nf-results" label="nf-results-h">
      <div ref={art} className="nf-res-curve" data-in={seen ? "" : undefined} aria-hidden="true">
        <svg viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="none">
          <g className="nf-res-hatch">
            {HATCH.map((x) => (
              <line key={x} x1={x} x2={x} y1={y(x) + 4} y2={H} vectorEffect="non-scaling-stroke" />
            ))}
          </g>
          <path className="nf-res-line" d={LINE} pathLength={1} vectorEffect="non-scaling-stroke" />
        </svg>
      </div>
      <Intro id="nf-results-h" align="left" badge="Results" icon={<ChartLineData01Icon size={14} />} title="What our clients get back." lead="Averages across the last 40 projects." />
      <Reveal as="dl" className="nf-res-stats">
        {STATS.map((s, i) => (
          <div key={s.label} className="nf-res-stat nf-rise" style={{ "--d": `${i * 90}ms` } as CSSProperties}>
            <dt className="nf-small nf-res-label">{s.label}</dt>
            <dd>
              <Count from={s.from} to={s.to} delay={300 + i * 90} label={`${s.to} ${s.label}`} className="nf-stat" />
            </dd>
          </div>
        ))}
      </Reveal>
    </Section>
  );
}
