"use client";

import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { DotBoardButton } from "@/items/dot-board-button/dot-board-button";
import { ChipTraceButton } from "@/items/chip-trace-button/chip-trace-button";
import { Band, Intro, TextLink } from "./parts";
import { Reveal, useInView, useReducedMotion } from "./reveal";

/* ---------- row 1: the agent terminal ----------
 * One story, played once when seen: the Install prompt is pasted (typed), the agent works through
 * three steps (each line's spinner turns into a tick in the same 1ch cell), then the real Dot Board
 * button appears in the preview strip. The finished state holds; it is also the reduced-motion frame.
 */

// The real first lines of the Dot Board button's Install prompt (items/dot-board-button/prompts.ts).
const PROMPT = [
  "# Dot Board button",
  "A 1-file React button from Ember. Add it to this project so it works and looks exactly like the source below…",
];
const STEPS = ["Added items/dot-board-button", "Added styles", "Added demo"];
const SPIN = ["⠋", "⠙", "⠹", "⠸", "⠼", "⠴", "⠦", "⠧", "⠇", "⠏"];
const TYPE_MS = 16; // per letter of the prompt
const STEP_MS = 760; // each step's work before its tick

function Terminal() {
  const ref = useRef<HTMLDivElement>(null);
  const seen = useInView(ref);
  const still = useReducedMotion();
  const total = PROMPT.reduce((n, l) => n + l.length, 0);
  const [typed, setTyped] = useState(0);
  const [done, setDone] = useState(0); // steps finished
  const [working, setWorking] = useState(-1); // the step with a spinner
  const [spin, setSpin] = useState(0);
  const [button, setButton] = useState(false);

  useEffect(() => {
    if (!seen) return;
    if (still) {
      setTyped(total);
      setDone(STEPS.length);
      setWorking(-1);
      setButton(true);
      return;
    }
    const timers: number[] = [];
    const at = (ms: number, fn: () => void) => timers.push(window.setTimeout(fn, ms));
    let t = 900; // after the window has settled in
    let n = 0;
    const startAt = performance.now() + t;
    const typer = window.setInterval(() => {
      if (performance.now() < startAt) return;
      n = Math.min(total, n + 1);
      setTyped(n);
      if (n >= total) window.clearInterval(typer);
    }, TYPE_MS);
    t += total * TYPE_MS + 500;
    STEPS.forEach((_, i) => {
      at(t + i * STEP_MS, () => setWorking(i));
      at(t + (i + 1) * STEP_MS - 120, () => {
        setDone(i + 1);
        setWorking(-1);
      });
    });
    t += STEPS.length * STEP_MS + 300;
    at(t, () => setButton(true));
    return () => {
      window.clearInterval(typer);
      timers.forEach(window.clearTimeout);
    };
  }, [seen, still, total]);

  // The spinner only runs while a step is working.
  useEffect(() => {
    if (working < 0) return;
    const id = window.setInterval(() => setSpin((s) => (s + 1) % SPIN.length), 80);
    return () => window.clearInterval(id);
  }, [working]);

  let left = typed;
  return (
    <div ref={ref} className="lp-win lp-term" aria-label="An agent installing the Dot Board button from its Install prompt" role="img">
      <div className="lp-win-bar" aria-hidden="true">
        <i />
        <i />
        <i />
        <span className="lp-mono">Agent</span>
      </div>
      <div className="lp-term-body" aria-hidden="true">
        {PROMPT.map((line, i) => {
          const show = line.slice(0, Math.max(0, left));
          left -= line.length;
          const caret = typed < total && show.length > 0 && show.length < line.length;
          return (
            <div key={i} className="lp-term-line">
              <span className="lp-term-mark lp-term-you">{i === 0 ? ">" : ""}</span>
              <span className={i === 0 ? "lp-term-strong" : undefined}>
                {show}
                {caret ? <span className="lp-term-caret" /> : null}
                <span className="lp-term-rest">{line.slice(show.length)}</span>
              </span>
            </div>
          );
        })}
        <div className="lp-term-gap" />
        {STEPS.map((s, i) => {
          const isDone = i < done;
          const isWorking = i === working;
          return (
            <div key={s} className="lp-term-line lp-term-step" data-on={isDone || isWorking ? "" : undefined}>
              <span className="lp-term-mark" data-done={isDone ? "" : undefined}>
                {isDone ? "✓" : isWorking ? SPIN[spin] : ""}
              </span>
              <span>{s}</span>
            </div>
          );
        })}
      </div>
      <div className="lp-term-preview" data-on={button ? "" : undefined}>
        <span className="lp-mono lp-term-label" aria-hidden="true">
          Preview
        </span>
        <div className="lp-term-slot">{button ? <DotBoardButton color="var(--lp-soft)" background="transparent" tabIndex={-1}>Hello human</DotBoardButton> : null}</div>
      </div>
    </div>
  );
}

/* ---------- row 2: one live item ----------
 * Chip Trace button, pressed on its own every few seconds while it is on screen: its traces draw
 * out slowly and leave fast, the page's motion rule in one piece. People can press it too.
 */
function LiveItem() {
  const box = useRef<HTMLDivElement>(null);
  const btn = useRef<HTMLButtonElement>(null);
  const still = useReducedMotion();
  useEffect(() => {
    const el = box.current;
    if (!el || still) return;
    let on = false;
    let id = 0;
    let first = 0;
    const press = () => {
      const b = btn.current;
      if (!b || document.hidden) return;
      const r = b.getBoundingClientRect();
      b.dispatchEvent(new MouseEvent("click", { bubbles: true, cancelable: true, detail: 1, clientX: r.left + r.width * (0.25 + Math.random() * 0.5), clientY: r.top + r.height / 2 }));
    };
    const io = new IntersectionObserver(([e]) => {
      if (e.isIntersecting && !on) {
        on = true;
        first = window.setTimeout(press, 900);
        id = window.setInterval(press, 3200);
      } else if (!e.isIntersecting && on) {
        on = false;
        window.clearTimeout(first);
        window.clearInterval(id);
      }
    }, { threshold: 0.5 });
    io.observe(el);
    return () => {
      io.disconnect();
      window.clearTimeout(first);
      window.clearInterval(id);
    };
  }, [still]);
  return (
    <div ref={box} className="lp-win lp-live">
      <div className="lp-win-bar" aria-hidden="true">
        <i />
        <i />
        <i />
        <span className="lp-mono">Chip Trace button</span>
      </div>
      <div className="lp-live-stage">
        <ChipTraceButton ref={btn} color="var(--lp-bg)" textColor="var(--lp-fg)" glowColor="var(--lp-ember-300)" onClick={(e) => e.preventDefault()}>
          Press me
        </ChipTraceButton>
      </div>
    </div>
  );
}

/* ---------- row 3: blending ----------
 * The same card twice. The token chips light one by one; as each lights, the "after" card takes
 * that token: color, then radius, then font. Real item stills from /previews.
 */
const TOKENS = [
  { key: "color", label: "Color" },
  { key: "radius", label: "Radius" },
  { key: "font", label: "Font" },
] as const;

function BlendCard({ after, on }: { after?: boolean; on: number }) {
  return (
    <figure className="lp-blend-card" data-color={after && on > 0 ? "" : undefined} data-radius={after && on > 1 ? "" : undefined} data-font={after && on > 2 ? "" : undefined}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src="/previews/velvet-grain-dark.webp" alt="" width={976} height={652} loading="lazy" decoding="async" />
      <figcaption>
        <span className="lp-blend-title">Velvet Grain</span>
        <span className="lp-blend-bar" />
        <span className="lp-blend-btn">Install</span>
      </figcaption>
    </figure>
  );
}

function Blend() {
  const ref = useRef<HTMLDivElement>(null);
  const seen = useInView(ref);
  const still = useReducedMotion();
  const [on, setOn] = useState(0);
  useEffect(() => {
    if (!seen) return;
    if (still) {
      setOn(TOKENS.length);
      return;
    }
    const ts = TOKENS.map((_, i) => window.setTimeout(() => setOn(i + 1), 1300 + i * 900));
    return () => ts.forEach(window.clearTimeout);
  }, [seen, still]);
  return (
    <div ref={ref} className="lp-blend" role="img" aria-label="The same card before and after the Blend prompt: it takes the project's color, corner radius and font">
      <div className="lp-blend-chips" aria-hidden="true">
        {TOKENS.map((t, i) => (
          <span key={t.key} className="lp-blend-chip lp-mono" data-on={on > i ? "" : undefined}>
            <i />
            {t.label}
          </span>
        ))}
      </div>
      <div className="lp-blend-pair" aria-hidden="true">
        <div className="lp-blend-side">
          <span className="lp-mono lp-blend-tag">Before</span>
          <BlendCard on={on} />
        </div>
        <div className="lp-blend-side">
          <span className="lp-mono lp-blend-tag">After</span>
          <BlendCard after on={on} />
        </div>
      </div>
    </div>
  );
}

/* ---------- the rows ---------- */

function Row({ title, text, link, flip, children, i }: { title: string; text: string; link: { href: string; label: string }; flip?: boolean; children: ReactNode; i: number }) {
  return (
    <Reveal className={flip ? "lp-feature lp-feature-flip" : "lp-feature"} style={{ "--row": i } as CSSProperties}>
      <div className="lp-cell lp-feature-text" data-flip={flip ? "" : undefined}>
        <i className="lp-x" aria-hidden="true" />
        <h3 className="lp-h3 lp-rise">{title}</h3>
        <p className="lp-body lp-rise" style={{ "--d": "100ms" } as CSSProperties}>
          {text}
        </p>
        <div className="lp-rise" style={{ "--d": "200ms" } as CSSProperties}>
          <TextLink href={link.href}>{link.label}</TextLink>
        </div>
      </div>
      <div className="lp-cell lp-feature-art" data-flip={flip ? "" : undefined}>
        <i className="lp-x" aria-hidden="true" />
        <div className="lp-art" aria-hidden="true" />
        <div className="lp-feature-win lp-settle">{children}</div>
      </div>
    </Reveal>
  );
}

export function Features({ links }: { links: { prompts: string; buttons: string; blend: string } }) {
  return (
    <section className="lp-sec" aria-labelledby="lp-features">
      <Intro id="lp-features" badge="Features" title="Motion that feels made by humans" lead="Real components, running live below." />
      <Band>
        <div className="lp-features">
          <Row i={0} title="One prompt, installed" text="Paste the Install prompt. Your agent adds the file, styles and demo." link={{ href: links.prompts, label: "See the prompts" }}>
            <Terminal />
          </Row>
          <Row i={1} flip title="Comes in slow, leaves fast" text="Every piece enters calmly and leaves fast, the way people expect." link={{ href: links.buttons, label: "Browse buttons" }}>
            <LiveItem />
          </Row>
          <Row i={2} title="Blends into your design" text="The Blend prompt fits each piece to your colors, type and spacing." link={{ href: links.blend, label: "How blending works" }}>
            <Blend />
          </Row>
        </div>
      </Band>
      <i className="lp-railx" aria-hidden="true" />
    </section>
  );
}
