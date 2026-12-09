"use client";

import { useEffect, useRef, useState, type CSSProperties, type ReactNode, type Ref } from "react";
import { DotBoardButton } from "@/items/dot-board-button/dot-board-button";
import { AsciiTideButton } from "@/items/ascii-tide-button/ascii-tide-button";
import { Band, Intro, TextLink } from "./parts";
import { Reveal, useOnScreen, useReducedMotion } from "./reveal";
import { scan } from "./scan";

/* ---------- row 1: the agent terminal ----------
 * One story, on a loop once seen: the Install prompt is pasted (typed), the agent works through
 * three steps (each line's spinner turns into a tick in the same 1ch cell), then a strip opens softly
 * under them and the real Dot Board button appears in it (user, 2026-12-07: the strip is not there
 * until the steps are done). The finished state holds a while, fades out fast and the story
 * starts again (user, 2026-12-07: never stop after one play). Reduced motion: the finished frame.
 * It plays only while it is on screen: once it has fully left, it stops and goes back to the start, and
 * it begins again when it comes back (user, 2026-12-09). Its box keeps the room the open strip needs,
 * so the strip opening never pushes the page (phones jumped every loop before).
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
const HOLD_MS = 3600; // the finished state, before the loop starts again
const OUT_MS = 260; // the fast fade out between loops

function Terminal() {
  const ref = useRef<HTMLDivElement>(null);
  const room = useRef<HTMLDivElement>(null);
  const live = useOnScreen(room);
  const still = useReducedMotion();
  const total = PROMPT.reduce((n, l) => n + l.length, 0);
  const [typed, setTyped] = useState(0);
  const [done, setDone] = useState(0); // steps finished
  const [working, setWorking] = useState(-1); // the step with a spinner
  const [spin, setSpin] = useState(0);
  const [open, setOpen] = useState(false); // the strip under the steps
  const [button, setButton] = useState(false);
  const [leaving, setLeaving] = useState(false);
  const [round, setRound] = useState(0);

  // The room the finished terminal needs (window bar + text + the open strip), kept from the start.
  useEffect(() => {
    const win = ref.current, box = room.current;
    if (!win || !box) return;
    const measure = () => {
      const bar = win.querySelector<HTMLElement>(".lp-win-bar")?.offsetHeight ?? 0;
      const body = win.querySelector<HTMLElement>(".lp-term-body")?.offsetHeight ?? 0;
      // the strip's height when open: its slot (it keeps its height while empty) and the slot's margins
      const slot = win.querySelector<HTMLElement>(".lp-term-slot");
      const cs = slot ? getComputedStyle(slot) : null;
      const strip = slot && cs ? slot.offsetHeight + parseFloat(cs.marginTop) + parseFloat(cs.marginBottom) : 0;
      box.style.minHeight = `${bar + body + strip + 2}px`; // + the window's 1px border, top and bottom
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(win.querySelector(".lp-term-body") ?? win);
    return () => ro.disconnect();
  }, []);

  useEffect(() => {
    if (!live) return;
    if (still) {
      setTyped(total);
      setDone(STEPS.length);
      setWorking(-1);
      setOpen(true);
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
    at(t, () => setOpen(true));
    t += 800; // the strip has opened
    at(t, () => setButton(true));
    t += HOLD_MS;
    at(t, () => setLeaving(true));
    at(t + OUT_MS, () => {
      setTyped(0);
      setDone(0);
      setWorking(-1);
      setButton(false);
      setOpen(false);
    });
    // The empty window shows again only once the steps have finished hiding, then the story restarts.
    at(t + OUT_MS + 550, () => {
      setLeaving(false);
      setRound((r) => r + 1);
    });
    return () => {
      window.clearInterval(typer);
      timers.forEach(window.clearTimeout);
      // Off screen: back to the start, unseen, so it plays from the top when it comes back.
      setTyped(0);
      setDone(0);
      setWorking(-1);
      setButton(false);
      setOpen(false);
      setLeaving(false);
    };
  }, [live, still, total, round]);

  // The spinner only runs while a step is working.
  useEffect(() => {
    if (working < 0) return;
    const id = window.setInterval(() => setSpin((s) => (s + 1) % SPIN.length), 80);
    return () => window.clearInterval(id);
  }, [working]);

  let left = typed;
  return (
    <div ref={room} className="lp-term-room">
    <div ref={ref} className="lp-win lp-term" data-leaving={leaving ? "" : undefined} aria-label="An agent installing the Dot Board button from its Install prompt" role="img">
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
      <div className="lp-term-open" data-open={open ? "" : undefined}>
        <div className="lp-term-preview">
          <div className="lp-term-slot" data-on={button ? "" : undefined}>
            {button ? <DotBoardButton color="var(--lp-soft)" background="transparent" tabIndex={-1}>Hello human</DotBoardButton> : null}
          </div>
        </div>
      </div>
    </div>
    </div>
  );
}

/* ---------- row 2: one live item ----------
 * ASCII Tide button in Ember's shape: square, with a pixel on each corner. It waits for the visitor:
 * hover to raise the drifting ASCII field, press for the ember tide. It never presses itself
 * (user, 2026-12-07).
 */
function LiveItem() {
  return (
    <div className="lp-win lp-live">
      <div className="lp-win-bar" aria-hidden="true">
        <i />
        <i />
        <i />
        <span className="lp-mono">ASCII Tide button</span>
      </div>
      <div className="lp-live-stage">
        <span className="lp-live-btn">
          <AsciiTideButton color="var(--lp-raised)" textColor="var(--lp-fg)" charColor="var(--lp-muted)" tideColor="var(--lp-ember-300)" onClick={(e) => e.preventDefault()}>
            Press me
          </AsciiTideButton>
        </span>
      </div>
    </div>
  );
}

/* ---------- row 3: blending ----------
 * One card, before and after (user, 2026-12-07). It shows the plain card an agent makes on its own.
 * Then the agent goes to work on it: our scan band (scan.ts, inspired by jakubantalik's agent scan)
 * sweeps over it the whole time, and the card takes Ember's tokens one at a time, slowly enough to
 * see each: the color, then the radius, then the font, each chip lighting as its token lands. The
 * result holds, then dissolves softly back into the plain card, and it plays again.
 * It plays only while on screen: once it has fully left, the scan stops at once and the card goes back
 * to plain, unseen; it starts over when it comes back (user, 2026-12-09).
 * Reduced motion: the finished card. Real item stills from /previews.
 */
const TOKENS = [
  { key: "color", label: "Color" },
  { key: "radius", label: "Radius" },
  { key: "font", label: "Font" },
] as const;
const READ_MS = 1800; // the agent reads the card before it changes anything
const TOKEN_MS = 2000; // each token: about 1.4s to land, then a breath before the next

function BlendCard({ step = 0, swap, ref }: { step?: number; swap?: boolean; ref?: Ref<HTMLElement> }) {
  return (
    <figure ref={ref} className="lp-blend-card" data-color={step > 0 ? "" : undefined} data-radius={step > 1 ? "" : undefined} data-font={step > 2 ? "" : undefined} data-swap={swap ? "" : undefined}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src="/previews/velvet-grain-dark.webp" alt="" width={976} height={652} loading="lazy" decoding="async" />
      <figcaption>
        <span className="lp-blend-title">Velvet Grain</span>
        <span className="lp-blend-btn">Install</span>
      </figcaption>
    </figure>
  );
}

function Blend() {
  const ref = useRef<HTMLDivElement>(null);
  const work = useRef<HTMLElement>(null); // the card the agent changes, over a plain copy of itself
  const live = useOnScreen(ref);
  const still = useReducedMotion();
  const [step, setStep] = useState(0);
  const [swap, setSwap] = useState(false); // the caption dims while the font changes over
  const [phase, setPhase] = useState<"before" | "blend" | "after">("before");

  useEffect(() => {
    const w = work.current;
    if (!live || !w) return;
    if (still) {
      setStep(TOKENS.length);
      setPhase("after");
      return;
    }
    let alive = true;
    let run: { cancel: () => void } | null = null;
    const timers: number[] = [];
    const wait = (ms: number) => new Promise<void>((r) => timers.push(window.setTimeout(r, ms)));

    (async () => {
      await document.fonts.ready;
      await w.querySelector("img")?.decode().catch(() => undefined);
      while (alive) {
        await wait(1600); // the plain card, as an agent makes it
        if (!alive) return;
        setPhase("blend");
        run = scan(w);
        await wait(READ_MS);
        // color, then radius: each eases in on its own
        for (let i = 1; i <= 2 && alive; i++) {
          setStep(i);
          await wait(TOKEN_MS);
        }
        if (!alive) return;
        // the font can't blend, so the caption dims, the font changes over, and it comes back
        setSwap(true);
        await wait(380);
        setStep(3);
        await wait(80);
        setSwap(false);
        await wait(TOKEN_MS);
        run?.cancel();
        run = null;
        if (!alive) return;
        setPhase("after");
        await wait(3600); // the blended card holds
        if (!alive) return;
        // Back to the start, softly: the result fades and blurs away, showing the plain copy under it.
        w.style.transition = "opacity 900ms cubic-bezier(0.45, 0, 0.55, 1), filter 900ms cubic-bezier(0.45, 0, 0.55, 1)";
        w.style.opacity = "0";
        w.style.filter = "blur(6px)";
        setPhase("before");
        await wait(940);
        if (!alive) return;
        // unseen, the card drops its tokens at once and is back on top, matching the copy exactly
        w.setAttribute("data-instant", "");
        setStep(0);
        await wait(60);
        w.style.transition = "none";
        w.style.opacity = "";
        w.style.filter = "";
        await wait(60);
        w.style.transition = "";
        w.removeAttribute("data-instant");
      }
    })();
    return () => {
      alive = false;
      timers.forEach(window.clearTimeout);
      run?.cancel();
      // Off screen: back to the plain card at once, unseen, ready to start over.
      w.setAttribute("data-instant", "");
      w.style.transition = "none";
      w.style.opacity = "";
      w.style.filter = "";
      setStep(0);
      setSwap(false);
      setPhase("before");
      window.setTimeout(() => {
        w.style.transition = "";
        w.removeAttribute("data-instant");
      }, 60);
    };
  }, [live, still]);

  return (
    <div ref={ref} className="lp-blend" role="img" aria-label="A plain card takes the project's color, then its corner radius, then its font, as the Blend prompt works on it">
      <div className="lp-blend-chips" aria-hidden="true">
        {TOKENS.map((t, i) => (
          <span key={t.key} className="lp-blend-chip lp-mono" data-on={step > i ? "" : undefined}>
            {t.label}
          </span>
        ))}
      </div>
      <div className="lp-blend-side" aria-hidden="true">
        <span className="lp-mono lp-blend-tag">{phase === "before" ? "Before" : phase === "blend" ? "Blending" : "After"}</span>
        <div className="lp-blend-slot">
          <BlendCard />
          <BlendCard ref={work} step={step} swap={swap} />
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
