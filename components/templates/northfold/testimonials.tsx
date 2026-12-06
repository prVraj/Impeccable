"use client";

/**
 * Testimonials: a quote card and a picture card. Switching: the old quote's words blur out fast
 * (200ms, all at once), the new quote's words rise one by one (45ms apart), the photo crossfades
 * while settling from 104%, and the name and role roll. It moves on by itself every 7s, but only
 * while on screen, with the tab visible, and not while hovered or focused; after the first click it
 * never moves on by itself again. Swipe on phones. The arrows are real buttons, and the quote area
 * is a polite live region.
 */

import { useEffect, useRef, useState, type CSSProperties, type PointerEvent } from "react";
import { QuoteDownIcon, ArrowLeft01Icon, ArrowRight01Icon } from "@/components/site/hugeicons";
import { Section } from "./parts";
import { Reveal, Words, useLive, useReducedMotion } from "./reveal";
import { Initials } from "./faux/bits";
import { LogoMark, MARKS } from "./logos";

/* Vraj Parikh's quote is real. The other three people, their companies and quotes are PLACEHOLDERS. */
const QUOTES = [
  {
    text: "Northfold felt like part of our team from week one. Every Friday we saw real software, and we launched two days early.",
    name: "Vraj Parikh",
    role: "Product designer",
    pic: "/window-stats/paddle.webp",
    mark: 0,
  },
  {
    text: "They didn't try to sell us extra features. They understood our workflow and built exactly what our people needed.",
    name: "Maya Lindqvist",
    role: "Head of Operations, Halvorsen Bank",
    pic: "/window-stats/salt.webp",
    mark: 1,
  },
  {
    text: "Our support tickets dropped in the first month. The design system they left behind is still how we build.",
    name: "Arjun Rao",
    role: "VP of Product, Verdano Retail",
    pic: "/window-stats/two.webp",
    mark: 2,
  },
  {
    text: "Calm, senior and honest. Nothing about the launch was a surprise, and that's rare.",
    name: "Lena Hart",
    role: "Chief Technology Officer, Oakridge Health",
    pic: "/window-stats/dune.webp",
    mark: 3,
  },
];

const ALTS = [
  "A lone paddle boarder on a still, misty lake.",
  "A wide, pale salt flat under a soft sky.",
  "Two people far apart on a pale salt flat, seen from above.",
  "The smooth ridge of a sand dune glowing orange.",
];

export function Testimonials() {
  const root = useRef<HTMLDivElement>(null);
  const live = useLive(root);
  const still = useReducedMotion();
  const [shown, setShown] = useState(0);
  const [on, setOn] = useState(true); // the shown quote's words are in
  const [out, setOut] = useState(false); // the old quote is blurring out
  const [held, setHeld] = useState(false); // hovered or focused
  const [manual, setManual] = useState(false); // clicked once: no more auto
  const busy = useRef<number>(0);
  const want = useRef(0); // where fast clicks are heading, so none is lost during the 200ms blur out
  const swipe = useRef<{ x: number; y: number } | null>(null);

  const go = (next: number) => {
    const n = (next + QUOTES.length) % QUOTES.length;
    want.current = n;
    if (n === shown) {
      window.clearTimeout(busy.current);
      setOut(false);
      return;
    }
    window.clearTimeout(busy.current);
    if (still) {
      setShown(n);
      return;
    }
    setOut(true);
    busy.current = window.setTimeout(() => {
      setOn(false);
      setOut(false);
      setShown(n);
    }, 200);
  };

  // New words rise after the swap has been painted once in their start state.
  useEffect(() => {
    if (on) return;
    let a = 0;
    let b = 0;
    a = requestAnimationFrame(() => {
      b = requestAnimationFrame(() => setOn(true));
    });
    return () => {
      cancelAnimationFrame(a);
      cancelAnimationFrame(b);
    };
  }, [on]);

  // Auto advance.
  useEffect(() => {
    if (manual || held || !live || still) return;
    const t = window.setTimeout(() => go(want.current + 1), 7000);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [shown, manual, held, live, still]);

  useEffect(() => () => window.clearTimeout(busy.current), []);

  const click = (d: number) => {
    setManual(true);
    go(want.current + d);
  };

  const down = (e: PointerEvent) => {
    if (e.pointerType === "mouse") return;
    swipe.current = { x: e.clientX, y: e.clientY };
  };
  const up = (e: PointerEvent) => {
    const s = swipe.current;
    swipe.current = null;
    if (!s) return;
    const dx = e.clientX - s.x;
    if (Math.abs(dx) > 44 && Math.abs(dx) > Math.abs(e.clientY - s.y) * 1.5) click(dx < 0 ? 1 : -1);
  };

  const q = QUOTES[shown];

  return (
    <Section id="testimonials" className="nf-testi" label="nf-testi-h">
      <h2 id="nf-testi-h" className="nf-sr">
        What clients say
      </h2>
      <Reveal className="nf-testi-row">
        <div
          ref={root}
          className="nf-testi-quote nf-card-rise"
          style={{ "--d": "0ms" } as CSSProperties}
          onPointerEnter={(e) => e.pointerType === "mouse" && setHeld(true)}
          onPointerLeave={(e) => e.pointerType === "mouse" && setHeld(false)}
          onFocus={() => setHeld(true)}
          onBlur={(e) => !e.currentTarget.contains(e.relatedTarget as Node) && setHeld(false)}
          onPointerDown={down}
          onPointerUp={up}
          onPointerCancel={() => (swipe.current = null)}
        >
          <QuoteDownIcon size={40} className="nf-testi-mark" aria-hidden="true" />
          <figure className="nf-testi-fig" aria-live="polite">
            <blockquote className="nf-testi-q" data-out={out ? "" : undefined}>
              <Words key={shown} as="p" text={q.text} className="nf-quote" play={on} />
            </blockquote>
            <figcaption className="nf-testi-foot">
              <span className="nf-testi-who">
                <Initials name={q.name} size={40} className="nf-testi-ini" />
                <span className="nf-testi-names">
                  <span className="nf-sr">
                    {q.name}, {q.role}
                  </span>
                  <span className="nf-troll" aria-hidden="true" style={{ "--n": shown, "--lh": "var(--nf-h3-lh)" } as CSSProperties}>
                    <span className="nf-troll-track">
                      {QUOTES.map((x) => (
                        <span key={x.name} className="nf-h3 nf-troll-line">
                          {x.name}
                        </span>
                      ))}
                    </span>
                  </span>
                  <span className="nf-troll" aria-hidden="true" style={{ "--n": shown, "--lh": "20px" } as CSSProperties}>
                    <span className="nf-troll-track">
                      {QUOTES.map((x) => (
                        <span key={x.name} className="nf-small nf-troll-line">
                          {x.role}
                        </span>
                      ))}
                    </span>
                  </span>
                </span>
              </span>
            </figcaption>
          </figure>
          <div className="nf-testi-arrows">
            <button type="button" className="nf-arrow" aria-label="Previous testimonial" onClick={() => click(-1)}>
              <ArrowLeft01Icon size={18} />
            </button>
            <button type="button" className="nf-arrow" data-ink="" aria-label="Next testimonial" onClick={() => click(1)}>
              <ArrowRight01Icon size={18} />
            </button>
          </div>
        </div>
        <div className="nf-testi-pic nf-card-rise" style={{ "--d": "120ms" } as CSSProperties}>
          {QUOTES.map((x, i) => (
            // eslint-disable-next-line @next/next/no-img-element
            <img key={x.pic} src={x.pic} alt={i === shown ? ALTS[i] : ""} aria-hidden={i === shown ? undefined : true} data-on={i === shown ? "" : undefined} width={1040} height={693} loading="lazy" decoding="async" />
          ))}
          <span className="nf-testi-brand" aria-hidden="true">
            {QUOTES.map((x, i) => (
              <span key={x.name} data-on={i === shown ? "" : undefined}>
                <LogoMark i={x.mark} size={24} />
                {MARKS[x.mark].name}
              </span>
            ))}
          </span>
        </div>
      </Reveal>
    </Section>
  );
}
