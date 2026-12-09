"use client";

/**
 * The landing page's text effects and its one "play when seen" trigger.
 * Every entrance plays once, when a quarter of its block is on screen (or half the screen is
 * filled by it, for blocks taller than the screen). With reduced motion everything is simply there.
 */

import { FireIcon } from "@/components/site/hugeicons";
import {
  createElement,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type CSSProperties,
  type ElementType,
  type ReactNode,
  type RefObject,
} from "react";

const useIso = typeof window === "undefined" ? useEffect : useLayoutEffect;

/** True when the person asked for reduced motion. Follows the setting live. */
export function useReducedMotion() {
  const [still, setStill] = useState(false);
  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const on = () => setStill(mq.matches);
    on();
    mq.addEventListener("change", on);
    return () => mq.removeEventListener("change", on);
  }, []);
  return still;
}

/** Becomes true once, when a quarter of the element is in view (`now` makes it true on mount, for the first screen). */
export function useInView(ref: RefObject<Element | null>, now = false) {
  const [seen, setSeen] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (now) {
      setSeen(true);
      return;
    }
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          const tall = e.intersectionRect.height >= window.innerHeight * 0.5;
          if (e.isIntersecting && (e.intersectionRatio >= 0.25 || tall)) {
            setSeen(true);
            io.disconnect();
          }
        }
      },
      { threshold: [0, 0.1, 0.25, 0.5] },
    );
    io.observe(el);
    return () => io.disconnect();
  }, [ref, now]);
  return seen;
}

/**
 * True only while the element is on screen and the tab is in front (universal rule, user 2026-12-09:
 * motion runs only while someone can see it, never in the background). It turns on when a quarter of
 * the element is in view (or it fills half the screen) and off once it has fully left, so a loop never
 * stops or restarts while any of it is still visible.
 */
export function useOnScreen(ref: RefObject<Element | null>) {
  const [on, setOn] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    let inView = false;
    const update = () => setOn(inView && !document.hidden);
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          const tall = e.intersectionRect.height >= window.innerHeight * 0.5;
          if (e.isIntersecting && (e.intersectionRatio >= 0.25 || tall)) inView = true;
          else if (!e.isIntersecting) inView = false;
        }
        update();
      },
      { threshold: [0, 0.1, 0.25, 0.5] },
    );
    io.observe(el);
    document.addEventListener("visibilitychange", update);
    return () => {
      io.disconnect();
      document.removeEventListener("visibilitychange", update);
    };
  }, [ref]);
  return on;
}

/** A block that carries data-live while it is on screen, so its CSS loops can pause off screen (`:not([data-live])`). */
export function LiveBox({ className, style, children }: { className?: string; style?: CSSProperties; children?: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  const live = useOnScreen(ref);
  return (
    <div ref={ref} className={className} style={style} data-live={live ? "" : undefined}>
      {children}
    </div>
  );
}

type RevealProps = {
  as?: ElementType;
  className?: string;
  style?: CSSProperties;
  children?: ReactNode;
  /** Play on mount instead of when seen (the hero). */
  now?: boolean;
  id?: string;
};

/** A block that gets data-in when seen. Children with lp-rise / lp-settle play from it, with their own --d delay. */
export function Reveal({ as = "div", className, style, children, now, id }: RevealProps) {
  const ref = useRef<HTMLElement>(null);
  const seen = useInView(ref, now);
  return createElement(as, { ref, className, style, id, "data-in": seen ? "" : undefined }, children);
}

type LettersProps = {
  as?: "h1" | "h2" | "h3";
  text: string;
  className?: string;
  /** Wait this long (ms) after it is seen. */
  start?: number;
  now?: boolean;
  id?: string;
};

/**
 * Letter reveal for the H1 and every H2: letters come in one by one, left to right, from blurred,
 * faint and a little low to sharp. Each word sits in a no-wrap box, so a word never breaks across
 * lines. Screen readers get the whole heading from aria-label; the letter boxes are hidden from them.
 */
export function Letters({ as = "h2", text, className, start = 0, now, id }: LettersProps) {
  const ref = useRef<HTMLElement>(null);
  const seen = useInView(ref, now);
  let i = 0;
  const words = text.split(" ");
  return createElement(
    as,
    {
      ref,
      id,
      className: className ? `lp-letters ${className}` : "lp-letters",
      "aria-label": text,
      "data-in": seen ? "" : undefined,
      style: { "--lp-start": `${start}ms` } as CSSProperties,
    },
    words.map((w, wi) => (
      <span key={wi} aria-hidden="true">
        <span className="lp-word">
          {[...w].map((ch, ci) => (
            <span key={ci} className="lp-letter" style={{ "--i": i++ } as CSSProperties}>
              {ch}
            </span>
          ))}
        </span>
        {wi < words.length - 1 ? " " : null}
      </span>
    )),
  );
}

/** `mark`: the Ember flame in front of the text, in the CTA ember. */
export type BadgePart = { text: string; mark?: boolean; chevron?: ReactNode };

/**
 * Type-on for badges and mono labels: the chip frame draws from the left (400ms), then the text
 * types in at 28ms a letter with a thin ember caret that blinks twice and leaves.
 * Until it plays the letters are hidden by CSS; the whole text is always there for screen readers.
 */
export function TypeOn({
  parts,
  start = 0,
  now,
  className,
  frame = true,
}: {
  parts: BadgePart[];
  start?: number;
  now?: boolean;
  className?: string;
  frame?: boolean;
}) {
  const ref = useRef<HTMLSpanElement>(null);
  const seen = useInView(ref, now);
  const still = useReducedMotion();
  const total = parts.reduce((n, p) => n + p.text.length, 0);
  const [phase, setPhase] = useState<"idle" | "typing" | "blink" | "done">("idle");
  const [n, setN] = useState(0);

  useEffect(() => {
    if (!seen) return;
    if (still) {
      setPhase("done");
      setN(total);
      return;
    }
    const timers: number[] = [];
    // The frame draws first, then the letters.
    timers.push(
      window.setTimeout(() => {
        setPhase("typing");
        setN(0);
        let k = 0;
        const tick = window.setInterval(() => {
          k += 1;
          setN(k);
          if (k >= total) {
            window.clearInterval(tick);
            setPhase("blink");
            timers.push(window.setTimeout(() => setPhase("done"), 1120));
          }
        }, 28);
        timers.push(tick);
      }, start + (frame ? 400 : 0)),
    );
    return () => timers.forEach((t) => (window.clearTimeout(t), window.clearInterval(t)));
  }, [seen, still, total, start, frame]);

  const shown = phase === "idle" ? total : n;
  const playing = seen && phase !== "idle";
  // Which part holds the caret: the one being typed, else the last.
  let before = 0;
  const label = parts.map((p) => p.text).join(" ");
  return (
    <span
      ref={ref}
      className={["lp-type", className].filter(Boolean).join(" ")}
      data-in={seen ? "" : undefined}
      style={{ "--lp-frame-delay": `${start}ms` } as CSSProperties}
    >
      <span style={{ position: "absolute", width: 1, height: 1, overflow: "hidden", clipPath: "inset(50%)", whiteSpace: "nowrap" }}>{label}</span>
      {frame ? <span className="lp-badge-frame" aria-hidden="true" style={{ animationDelay: `${start}ms` }} /> : null}
      {parts.map((p, pi) => {
        const from = before;
        before += p.text.length;
        const visible = Math.max(0, Math.min(p.text.length, shown - from));
        const caretHere =
          playing && phase !== "done" && (phase === "blink" ? pi === parts.length - 1 : shown >= from && (shown < before || pi === parts.length - 1));
        return (
          <span key={pi} className="lp-badge-part" aria-hidden="true">
            {p.mark ? <FireIcon size={14} strokeWidth={1.75} className="lp-badge-mark" /> : null}
            <span>
              <span className="lp-type-ch" style={!seen ? { opacity: 0 } : undefined}>
                {p.text.slice(0, visible)}
              </span>
              {caretHere ? <span className="lp-caret" data-on={phase === "blink" ? "" : undefined} style={phase === "typing" ? { opacity: 1 } : undefined} /> : null}
              <span className="lp-type-rest">{p.text.slice(visible)}</span>
            </span>
            {p.chevron ?? null}
          </span>
        );
      })}
    </span>
  );
}

/**
 * A paragraph that rises in line by line (12px, 800ms), 90ms apart. Lines are found after layout,
 * so it works at any width.
 */
export function LineRise({ text, className, start = 0, now }: { text: string; className?: string; start?: number; now?: boolean }) {
  const ref = useRef<HTMLParagraphElement>(null);
  const seen = useInView(ref, now);
  useIso(() => {
    const el = ref.current;
    if (!el) return;
    const words = el.querySelectorAll<HTMLElement>(".lp-lr");
    let line = -1;
    let top = -Infinity;
    words.forEach((w) => {
      if (w.offsetTop > top + 2) {
        line += 1;
        top = w.offsetTop;
      }
      w.style.setProperty("--d", `${start + line * 90}ms`);
    });
  }, [start]);
  const words = text.split(" ");
  return (
    <p ref={ref} className={className} data-in={seen ? "" : undefined} aria-label={text}>
      {words.map((w, i) => (
        <span key={i} aria-hidden="true">
          <span className="lp-lr lp-rise" style={{ display: "inline-block" }}>
            {w}
          </span>
          {i < words.length - 1 ? " " : null}
        </span>
      ))}
    </p>
  );
}

/**
 * Two-tone statement: the `lead` (the problem) in muted gray, the `rest` (the answer) in white.
 * Plain text, no motion of its own; the Reveal around it brings it in.
 */
export function WordScroll({ lead, rest, className }: { lead: string; rest: string; className?: string }) {
  return (
    <p className={className}>
      <span className="lp-ws-lead">{lead}</span> {rest}
    </p>
  );
}
