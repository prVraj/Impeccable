"use client";

import type { CSSProperties } from "react";
import { Building03Icon } from "./icons";
import { BOOK, Btn, Intro, Section } from "./parts";
import { Reveal } from "./reveal";
import { Count } from "./count";

/* PLACEHOLDER numbers: swap them for the studio's real ones. */
const ROWS = [
  { label: "Average time to launch", from: 0, to: 11, unit: "\u00a0weeks" },
  { label: "Clients who come back", from: 0, to: 94, unit: "%" },
  { label: "People using what we built", from: 0, to: 38, unit: "M" },
];

/** About: an intro with a button on its right, then a picture card with the big number and a numbers card. */
export function About() {
  return (
    <Section id="about" className="nf-about" label="nf-about-h">
      <Intro
        id="nf-about-h"
        align="left"
        badge="About us"
        icon={<Building03Icon size={14} />}
        title="Built to ship software that lasts."
        side={
          <Btn href={BOOK} variant="secondary">
            Book a call
          </Btn>
        }
      />
      <Reveal className="nf-about-grid">
        <figure className="nf-about-pic nf-card-rise" style={{ "--d": "0ms" } as CSSProperties}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/window-stats/salt.webp" alt="A person standing alone on a wet salt flat under a wide cloudy sky." width={1280} height={960} loading="lazy" decoding="async" />
          <figcaption className="nf-about-cap">
            <Count from="0+" to="140+" className="nf-stat" label="Products shipped:" />
            <span className="nf-h3">Products shipped</span>
            <span className="nf-small nf-about-sub">Web apps, dashboards and platforms for teams of 500 to 50,000.</span>
          </figcaption>
        </figure>
        <div className="nf-dbl nf-card-rise" style={{ "--d": "90ms" } as CSSProperties}>
          <div className="nf-dbl-in nf-about-nums">
            <p className="nf-lead">We’re a small senior team that skips the busywork and focuses on software that moves real numbers.</p>
            <dl className="nf-about-rows">
              {ROWS.map((r, i) => (
                <div key={r.label} className="nf-about-row">
                  <dt className="nf-body">{r.label}</dt>
                  <dd className="nf-about-val">
                    <Count from={r.from} to={r.to} delay={300 + i * 120} />
                    <span>{r.unit}</span>
                  </dd>
                </div>
              ))}
            </dl>
          </div>
        </div>
      </Reveal>
    </Section>
  );
}
