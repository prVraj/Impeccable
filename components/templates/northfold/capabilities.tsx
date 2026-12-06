"use client";

import type { CSSProperties, ReactNode } from "react";
import { Layers01Icon } from "./icons";
import { Intro, Section } from "./parts";
import { Reveal } from "./reveal";
import { PlatformsUI, LayersUI, ParallelUI, StackUI } from "./faux/bento-uis";

type Cell = { title: string; text: string; wide: boolean; ui: ReactNode; label: string; key: string };

const CELLS: Cell[] = [
  { key: "platforms", title: "Every platform", text: "Web, mobile, desktop and the admin tools behind them.", wide: false, ui: <PlatformsUI />, label: "Chips for web app, iOS, Android, desktop, admin, API, dashboards and docs drifting past." },
  { key: "layers", title: "Design systems that last", text: "Tokens, components and docs your team can grow for years.", wide: true, ui: <LayersUI />, label: "Three stacked layers drawn in dots, like the layers of a design system." },
  { key: "parallel", title: "Teams in parallel", text: "Research, design and engineering move together, not in a queue.", wide: true, ui: <ParallelUI />, label: "One node linked to research, design, frontend, backend and QA, with light running to each at once." },
  { key: "stack", title: "The right stack for the job", text: "We pick tools for your scale and your rules, not for the trend.", wide: false, ui: <StackUI />, label: "Planning a launch for two million users: of fast to ship, built to scale and locked down, built to scale is picked." },
];

/** Capabilities: a 2 × 2 bento of double frame cards, narrow + wide, then wide + narrow. */
export function Capabilities() {
  return (
    <Section id="capabilities" className="nf-caps" label="nf-caps-h">
      <Intro id="nf-caps-h" badge="Capabilities" icon={<Layers01Icon size={14} />} title="Everything a serious product needs." lead="Strategy, design, engineering and growth, under one roof." />
      <Reveal as="ul" className="nf-bento">
        {CELLS.map((c, i) => (
          <li key={c.key} className="nf-dbl nf-bento-cell nf-card-rise" data-wide={c.wide ? "" : undefined} style={{ "--d": `${i * 90}ms` } as CSSProperties}>
            <div className="nf-dbl-in nf-bento-in">
              <p className="nf-sr">{c.label}</p>
              <div className="nf-bento-art" aria-hidden="true">
                {c.ui}
              </div>
              <div className="nf-bento-text">
                <h3 className="nf-h3">{c.title}</h3>
                <p className="nf-body">{c.text}</p>
              </div>
            </div>
          </li>
        ))}
      </Reveal>
    </Section>
  );
}
