"use client";

import type { CSSProperties, ReactNode } from "react";
import { Route01Icon } from "./icons";
import { Intro, Section } from "./parts";
import { Reveal } from "./reveal";
import { Mesh, PALETTE } from "./mesh";
import { BriefUI, HubUI, ChecklistUI } from "./faux/process-uis";

type Step = { title: string; time: string; text: string; palette: string[]; ui: ReactNode; label: string };

const STEPS: Step[] = [
  {
    title: "Discover",
    time: "Weeks 1–2",
    text: "We learn your users, systems and goals, and turn them into one clear brief.",
    palette: [PALETTE.lilac, PALETTE.peach, PALETTE.cream],
    ui: <BriefUI delay={0} />,
    label: "A project brief card where the goal types itself in, with a new insight every few seconds.",
  },
  {
    title: "Design and build",
    time: "Weeks 3–10",
    text: "Design and engineering work side by side, and you see working software every Friday.",
    palette: [PALETTE.sage, PALETTE.mist, PALETTE.cream],
    ui: <HubUI delay={400} />,
    label: "The Northfold mark linked to six tools: design, code, data, security, testing and analytics.",
  },
  {
    title: "Launch and scale",
    time: "Ongoing",
    text: "We ship, measure and keep improving, as long as you need us.",
    palette: [PALETTE.sky, PALETTE.lilac, PALETTE.cream],
    ui: <ChecklistUI delay={800} />,
    label: "A launch checklist ticking off load tests, security, docs, training and going live.",
  },
];

/** Process: three cards, each a mesh panel with a small live screen, then a title line with its orb. */
export function Process() {
  return (
    <Section id="process" className="nf-process" label="nf-process-h">
      <Intro id="nf-process-h" badge="Process" icon={<Route01Icon size={14} />} title="From brief to launch, in three steps." lead="Clear steps, weekly demos, and no surprises on the way." />
      <Reveal as="ol" className="nf-steps">
        {STEPS.map((s, i) => (
          <li key={s.title} className="nf-step nf-card-rise" style={{ "--d": `${i * 90}ms` } as CSSProperties}>
            <Mesh palette={s.palette} drift={0.45} grain={0.06} className="nf-step-panel">
              <p className="nf-sr">{s.label}</p>
              <div className="nf-step-ui" aria-hidden="true">
                {s.ui}
              </div>
            </Mesh>
            <div className="nf-step-title">
              <Mesh palette={s.palette} drift={0.3} grain={0.08} className="nf-orb" inline>
                <span className="nf-mono nf-orb-num" aria-hidden="true">
                  {String(i + 1).padStart(2, "0")}
                </span>
              </Mesh>
              <h3 className="nf-h3">{s.title}</h3>
              <span className="nf-mono nf-time">{s.time}</span>
            </div>
            <p className="nf-body nf-step-text">{s.text}</p>
          </li>
        ))}
      </Reveal>
    </Section>
  );
}
