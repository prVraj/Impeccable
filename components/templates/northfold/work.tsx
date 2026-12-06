"use client";

/**
 * Selected work: three tall photo cards. Each photo drifts a little slower than its card as you
 * scroll (6%), only while the card is near the screen. Inside sits a frosted panel with the client,
 * one line and a result. When a card is seen its panel rises 16px, then its words come in.
 * The clients are made up; the photos are free license photos saved in public/templates/northfold/.
 */

import { useEffect, useRef, type CSSProperties } from "react";
import { Briefcase01Icon } from "./icons";
import { Btn, Intro, Section, jump } from "./parts";
import { Reveal, Words, useInView, useReducedMotion } from "./reveal";
import { Count } from "./count";

/* Made-up clients. PLACEHOLDER results: replace with your own. */
const WORK = [
  {
    client: "Halvorsen Bank",
    line: "One portal for 3 million customers, built in 14 weeks.",
    from: "0%",
    to: "62%",
    label: "fewer calls to support",
    pic: "/templates/northfold/work-hills.webp",
    alt: "Morning fog drifting between soft green hills and a few lone trees.",
  },
  {
    client: "Verdano Retail",
    line: "A store platform that stayed fast through the biggest sale of the year.",
    from: "0.0×",
    to: "2.4×",
    label: "faster checkout",
    pic: "/templates/northfold/work-dawn.webp",
    alt: "Two rocky peaks rising out of a sea of clouds under a pink dawn sky.",
  },
  {
    client: "Oakridge Health",
    line: "A calm scheduling tool for 8,000 care staff.",
    from: "0\u00a0hrs",
    to: "9\u00a0hrs",
    label: "saved per nurse each month",
    pic: "/templates/northfold/work-dunes.webp",
    alt: "Rippled sand dunes under a hazy sun, with footprints leading away.",
  },
];

function Card({ w, i }: { w: (typeof WORK)[number]; i: number }) {
  const card = useRef<HTMLElement>(null);
  const img = useRef<HTMLImageElement>(null);
  const seen = useInView(card);
  const still = useReducedMotion();

  // The photo drifts 6% slower than the card while the card is near the screen.
  useEffect(() => {
    const el = card.current;
    const pic = img.current;
    if (!el || !pic || still) return;
    let raf = 0;
    let near = false;
    const paint = () => {
      raf = 0;
      const r = el.getBoundingClientRect();
      const off = (r.top + r.height / 2 - window.innerHeight / 2) * -0.06;
      pic.style.transform = `translate3d(0, ${off.toFixed(1)}px, 0)`;
    };
    const onScroll = () => {
      if (near && !raf) raf = requestAnimationFrame(paint);
    };
    const io = new IntersectionObserver((e) => {
      near = e[0].isIntersecting;
      onScroll();
    }, { rootMargin: "100px" });
    io.observe(el);
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      io.disconnect();
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      if (raf) cancelAnimationFrame(raf);
    };
  }, [still]);

  return (
    <article ref={card} className="nf-work-card" data-in={seen ? "" : undefined} aria-labelledby={`nf-work-${i}`}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img ref={img} className="nf-work-pic" src={w.pic} alt={w.alt} width={2400} height={1200} loading="lazy" decoding="async" />
      <span className="nf-mono nf-work-edge" data-side="left" aria-hidden="true">
        {String(i + 1).padStart(2, "0")}
      </span>
      <span className="nf-mono nf-work-edge" data-side="right" aria-hidden="true">
        / {String(WORK.length).padStart(2, "0")}
      </span>
      <div className="nf-work-panel">
        <Words as="h3" id={`nf-work-${i}`} text={w.client} className="nf-work-client" play={seen} start={350} />
        <Words as="p" text={w.line} className="nf-body nf-work-line" play={seen} start={500} />
        <p className="nf-work-result">
          <Count from={w.from} to={w.to} delay={700} label={`${w.to} ${w.label}`} className="nf-stat" />
          <span className="nf-small">{w.label}</span>
        </p>
      </div>
    </article>
  );
}

export function Work() {
  return (
    <Section id="work" className="nf-work" label="nf-work-h">
      <Intro
        id="nf-work-h"
        align="left"
        badge="Work"
        icon={<Briefcase01Icon size={14} />}
        title="Real products, real results."
        side={
          <Btn href="#contact" variant="secondary" onClick={(e) => jump(e, "#contact")}>
            View all work
          </Btn>
        }
      />
      <Reveal className="nf-work-list">
        {WORK.map((w, i) => (
          <div key={w.client} className="nf-card-rise" style={{ "--d": "0ms" } as CSSProperties}>
            <Card w={w} i={i} />
          </div>
        ))}
      </Reveal>
    </Section>
  );
}
