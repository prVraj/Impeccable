"use client";

/**
 * Why Northfold: four cards that stick and stack as you scroll (1024px and up). Each card sticks
 * 14px lower than the one before, so the earlier cards peek out above it. While a new card slides
 * over, the one under it eases to 96% and its content dims to half, tied to the scroll (no jumps).
 * A sticky index on the left follows the active card; a pill click glides to its card. Each small
 * screen plays only while its card is the active one. Under 1024px: plain stacked cards, each
 * screen plays when seen.
 */

import { useEffect, useRef, useState, type CSSProperties, type MouseEvent, type ReactNode } from "react";
import Link from "@/components/site/link";
import { StarIcon } from "./icons";
import { Intro, Section } from "./parts";
import { Mesh, PALETTE } from "./mesh";
import { smoothTo } from "./smooth-scroll";
import { DemoUI, ConnectUI, SecurityUI, HandoverUI } from "./faux/why-uis";

type Card = { title: string; text: string; label: string; palette: string[]; ui: (active: boolean) => ReactNode; pill: string };

const CARDS: Card[] = [
  {
    pill: "Weekly demos",
    title: "Weekly demos, never surprises",
    text: "Every Friday you see working software, not slides. You always know where the project is.",
    label: "A Friday demo card: design, frontend and backend progress bars fill, then a live preview link appears.",
    palette: [PALETTE.sky, PALETTE.mist, PALETTE.cream],
    ui: (a) => <DemoUI active={a} />,
  },
  {
    pill: "Your stack",
    title: "Built on your stack",
    text: "We work inside your cloud, your tools and your rules, so nothing needs to move.",
    label: "A connecting pill draws three lines down to single sign on, a data warehouse and a CRM.",
    palette: [PALETTE.sage, PALETTE.mist, PALETTE.cream],
    ui: (a) => <ConnectUI active={a} />,
  },
  {
    pill: "Security",
    title: "Security from day one",
    text: "Reviews, encryption and audits are part of every sprint, not a last minute scramble.",
    label: "Security checks running over a list: access reviewed, data encrypted, pen test passed, audit log on, backups verified.",
    palette: [PALETTE.lilac, PALETTE.mist, PALETTE.cream],
    ui: (a) => <SecurityUI active={a} />,
  },
  {
    pill: "You own it",
    title: "You own everything",
    text: "Code, designs and docs are yours from day one. We hand over cleanly, whenever you want.",
    label: "A handover dialog for 1,284 files: one person's access changes from can view to owner.",
    palette: [PALETTE.peach, PALETTE.lilac, PALETTE.cream],
    ui: (a) => <HandoverUI active={a} />,
  },
];

const TOP = 120; // px: where the first card sticks
const STEP = 14; // px: each later card sticks this much lower

export function Why() {
  const list = useRef<HTMLOListElement>(null);
  const [active, setActive] = useState(0);
  const [stack, setStack] = useState(false);

  // Desktop only: follow the scroll while the list is near the screen.
  useEffect(() => {
    const ol = list.current;
    if (!ol) return;
    const mq = window.matchMedia("(min-width: 1024px)");
    let raf = 0;
    let near = false;
    const cards = () => Array.from(ol.children) as HTMLElement[];

    const paint = () => {
      raf = 0;
      const els = cards();
      let act = 0;
      for (let i = 0; i < els.length; i++) {
        const el = els[i];
        const inner = el.firstElementChild as HTMLElement | null;
        if (!inner) continue;
        const stuckAt = TOP + i * STEP;
        const top = el.getBoundingClientRect().top;
        if (top <= stuckAt + 1) act = i;
        // How far the next card has come over this one: 0 (not yet) to 1 (fully on top).
        const next = els[i + 1];
        let p = 0;
        if (next) {
          const nt = next.getBoundingClientRect().top;
          const h = el.offsetHeight;
          p = Math.min(1, Math.max(0, 1 - (nt - (stuckAt + STEP)) / h));
        }
        inner.style.transform = p > 0 ? `scale(${1 - 0.04 * p})` : "";
        inner.style.setProperty("--dim", String(1 - 0.5 * p));
      }
      setActive(act);
    };
    const onScroll = () => {
      if (near && !raf) raf = requestAnimationFrame(paint);
    };
    const io = new IntersectionObserver((e) => {
      near = e[0].isIntersecting;
      if (near) onScroll();
    }, { rootMargin: "200px" });

    const setup = () => {
      const on = mq.matches;
      setStack(on);
      if (on) {
        io.observe(ol);
        window.addEventListener("scroll", onScroll, { passive: true });
        window.addEventListener("resize", onScroll);
        onScroll();
      } else {
        io.disconnect();
        window.removeEventListener("scroll", onScroll);
        window.removeEventListener("resize", onScroll);
        for (const el of cards()) {
          const inner = el.firstElementChild as HTMLElement | null;
          inner?.style.removeProperty("transform");
          inner?.style.removeProperty("--dim");
        }
      }
    };
    setup();
    mq.addEventListener("change", setup);
    return () => {
      mq.removeEventListener("change", setup);
      io.disconnect();
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      if (raf) cancelAnimationFrame(raf);
    };
  }, []);

  // A pill glides the page to where its card sits on top of the stack.
  const go = (e: MouseEvent, i: number) => {
    const ol = list.current;
    const el = ol?.children[i] as HTMLElement | undefined;
    if (!ol || !el) return;
    e.preventDefault();
    let y = ol.getBoundingClientRect().top + window.scrollY;
    for (let k = 0; k < i; k++) y += (ol.children[k] as HTMLElement).offsetHeight + parseFloat(getComputedStyle(ol).rowGap || "0");
    if (smoothTo(y - (TOP + i * STEP))) return;
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    window.scrollTo({ top: y - (TOP + i * STEP), behavior: still ? "auto" : "smooth" });
  };

  return (
    <Section id="why" className="nf-why" label="nf-why-h">
      <Intro id="nf-why-h" align="left" badge="Why us" icon={<StarIcon size={14} />} title="Senior team. Simple process." lead="Everything big companies need from a partner, without the layers." />
      <div className="nf-why-grid">
        <nav className="nf-why-index" aria-label="Why us">
          <ol>
            {CARDS.map((c, i) => (
              <li key={c.pill}>
                <Link href={`#nf-why-${i}`} className="nf-why-pill" data-on={active === i ? "" : undefined} aria-current={active === i ? "true" : undefined} onClick={(e) => go(e, i)}>
                  <span className="nf-mono nf-why-n">{String(i + 1).padStart(2, "0")}</span>
                  {c.pill}
                </Link>
              </li>
            ))}
          </ol>
        </nav>
        <ol ref={list} className="nf-why-cards">
          {CARDS.map((c, i) => (
            <li key={c.title} id={`nf-why-${i}`} className="nf-why-card" style={{ "--i": i } as CSSProperties}>
              <div className="nf-dbl nf-why-frame">
                <div className="nf-why-inner">
                  <div className="nf-why-text">
                    <span className="nf-why-big" aria-hidden="true">
                      {String(i + 1).padStart(2, "0")}
                    </span>
                    <h3 className="nf-h3">{c.title}</h3>
                    <p className="nf-body">{c.text}</p>
                  </div>
                  <Mesh palette={c.palette} drift={0.4} grain={0.06} className="nf-why-mesh">
                    <p className="nf-sr">{c.label}</p>
                    <div className="nf-why-ui" aria-hidden="true">
                      {c.ui(stack ? active === i : true)}
                    </div>
                  </Mesh>
                </div>
              </div>
            </li>
          ))}
        </ol>
      </div>
    </Section>
  );
}
