"use client";

/**
 * Services: a calm index of four rows split by hairlines. One row is open at a time (the first on
 * load). Opening is slow: the row grows, its picture unrolls from the top while settling from a
 * touch larger, then the text and button rise. Closing is a soft fold (about 560ms, gentle start and
 * landing): the text fades, the picture rolls back up and the row folds shut, the reverse of opening.
 * The rows below glide with the height, never jump. The whole row is the tap target; the round
 * toggle is the keyboard control (aria-expanded + aria-controls, the panel is a region).
 */

import { useState, type CSSProperties, type ReactNode } from "react";
import { CodeIcon } from "@/components/site/hugeicons";
import { GridViewIcon, Target02Icon, PenTool03Icon, ChartIncreaseIcon } from "./icons";
import { Btn, Intro, Section, jump } from "./parts";
import { Reveal, Words } from "./reveal";

type Service = { title: string; icon: ReactNode; chips: string[]; pic: string; alt: string; text: string };

const SERVICES: Service[] = [
  {
    title: "Strategy",
    icon: <Target02Icon size={30} strokeWidth={1.4} />,
    chips: ["Discovery", "Roadmaps", "Audits"],
    pic: "/window-stats/paddle.webp",
    alt: "A lone paddle boarder on a still, misty lake between soft blue mountains.",
    text: "We study your users, your data and your goals, then agree on the smallest plan that moves the biggest number.",
  },
  {
    title: "Design",
    icon: <PenTool03Icon size={30} strokeWidth={1.4} />,
    chips: ["Product design", "Design systems", "Prototypes"],
    pic: "/window-stats/two.webp",
    alt: "Two people far apart on a wide, pale salt flat, seen from above.",
    text: "We design every screen and every state, and leave you a design system your team can keep growing.",
  },
  {
    title: "Build",
    icon: <CodeIcon size={30} strokeWidth={1.4} />,
    chips: ["Web apps", "Integrations", "Platforms"],
    pic: "/window-stats/dune.webp",
    alt: "The smooth ridge of a sand dune glowing orange under a pale sky.",
    text: "We build fast, secure software on your stack, with weekly demos so nothing is ever a surprise.",
  },
  {
    title: "Scale",
    icon: <ChartIncreaseIcon size={30} strokeWidth={1.4} />,
    chips: ["Performance", "Analytics", "Growth"],
    pic: "/window-stats/empty.webp",
    alt: "A single white chair in soft light on a pale gray floor.",
    text: "After launch we stay on to make it faster, measure what matters and grow what works.",
  },
];

export function Services() {
  const [open, setOpen] = useState(0);
  const toggle = (i: number) => setOpen((o) => (o === i ? -1 : i));

  return (
    <Section id="services" className="nf-services" label="nf-services-h">
      <Intro id="nf-services-h" badge="Services" icon={<GridViewIcon size={14} />} title="From first sketch to millions of users." />
      <Reveal as="ul" className="nf-svc-list">
        {SERVICES.map((s, i) => {
          const on = open === i;
          const id = `nf-svc-${i}`;
          return (
            <li key={s.title} className="nf-svc nf-fade" data-open={on ? "" : undefined} style={{ "--d": `${i * 90}ms` } as CSSProperties}>
              {/* The whole row opens it on a tap; the toggle below is the keyboard and screen reader control. */}
              <div className="nf-svc-head" onClick={() => toggle(i)}>
                <span className="nf-svc-icon" aria-hidden="true">
                  {s.icon}
                </span>
                <span className="nf-svc-name">
                  <Words as="h3" text={s.title} className="nf-svc-title" start={120 + i * 90} />
                  <sup className="nf-mono nf-svc-num" aria-hidden="true">
                    {String(i + 1).padStart(2, "0")}
                  </sup>
                </span>
                <ul className="nf-svc-chips" aria-label={`${s.title} includes`}>
                  {s.chips.map((c) => (
                    <li key={c} className="nf-chip">
                      {c}
                    </li>
                  ))}
                </ul>
                <button
                  type="button"
                  className="nf-svc-toggle"
                  aria-expanded={on}
                  aria-controls={id}
                  aria-label={`${on ? "Close" : "Open"} ${s.title}`}
                  onClick={(e) => {
                    e.stopPropagation();
                    toggle(i);
                  }}
                >
                  <span className="nf-plus" aria-hidden="true">
                    <i />
                    <i />
                  </span>
                </button>
              </div>
              <div id={id} role="region" aria-label={s.title} className="nf-svc-panel" inert={!on}>
                <div className="nf-svc-panel-in">
                  <div className="nf-svc-body">
                    <figure className="nf-svc-pic">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img src={s.pic} alt={s.alt} width={1040} height={693} loading="lazy" decoding="async" />
                    </figure>
                    <div className="nf-svc-text">
                      <p className="nf-body nf-svc-copy">{s.text}</p>
                      <Btn href="#process" variant="secondary" full className="nf-svc-btn" onClick={(e) => jump(e, "#process")}>
                        How we work
                      </Btn>
                    </div>
                  </div>
                </div>
              </div>
            </li>
          );
        })}
      </Reveal>
    </Section>
  );
}
