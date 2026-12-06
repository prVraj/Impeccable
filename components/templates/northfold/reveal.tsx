"use client";

/**
 * Northfold's entrances and its "play while seen" helpers.
 * Every entrance plays once, when a quarter of its block is on screen (or it fills half the screen).
 * With reduced motion everything is simply there. Without JavaScript nothing is hidden: the hidden
 * start states live inside `@media (scripting: enabled)` in northfold.css.
 */

import {
  createElement,
  useEffect,
  useRef,
  useState,
  type CSSProperties,
  type ElementType,
  type ReactNode,
  type RefObject,
} from "react";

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

/** Becomes true once, when a quarter of the element is in view. `now` makes it true on mount (the hero). */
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
 * True while the element is on screen (any part, with a small margin) and the tab is visible.
 * Loops, marquees and mesh drift use it to rest when nobody can see them.
 */
export function useLive(ref: RefObject<Element | null>, margin = "80px") {
  const [live, setLive] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    let onScreen = false;
    const update = () => setLive(onScreen && document.visibilityState === "visible");
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) onScreen = e.isIntersecting;
        update();
      },
      { rootMargin: margin },
    );
    io.observe(el);
    document.addEventListener("visibilitychange", update);
    return () => {
      io.disconnect();
      document.removeEventListener("visibilitychange", update);
    };
  }, [ref, margin]);
  return live;
}

type RevealProps = {
  as?: ElementType;
  className?: string;
  style?: CSSProperties;
  children?: ReactNode;
  now?: boolean;
  id?: string;
} & Record<string, unknown>;

/** A block that gets data-in when seen. Children with nf-rise / nf-fade play from it, each with its own --d delay. */
export function Reveal({ as = "div", className, style, children, now, id, ...rest }: RevealProps) {
  const ref = useRef<HTMLElement>(null);
  const seen = useInView(ref, now);
  return createElement(as, { ref, className, style, id, "data-in": seen ? "" : undefined, ...rest }, children);
}

type WordsProps = {
  as?: "h1" | "h2" | "h3" | "p" | "span" | "blockquote";
  text: string;
  className?: string;
  /** Wait this long (ms) after it is seen. */
  start?: number;
  now?: boolean;
  id?: string;
  /** Play when this is true instead of when seen (a parent decides). */
  play?: boolean;
};

/**
 * Word rise for headings: each word comes up from a little low, blurred and faint, 45ms apart.
 * Screen readers get the whole text once from a hidden copy; the word boxes are hidden from them.
 */
export function Words({ as = "h2", text, className, start = 0, now, id, play }: WordsProps) {
  const ref = useRef<HTMLElement>(null);
  const seen = useInView(ref, now);
  const on = play ?? seen;
  const words = text.split(" ");
  return createElement(
    as,
    {
      ref,
      id,
      className: className ? `nf-words ${className}` : "nf-words",
      "data-in": on ? "" : undefined,
      style: { "--start": `${start}ms` } as CSSProperties,
    },
    <span className="nf-sr">{text}</span>,
    words.map((w, i) => (
      <span key={i} aria-hidden="true">
        <span className="nf-w" style={{ "--i": i } as CSSProperties}>
          {w}
        </span>
        {i < words.length - 1 ? " " : null}
      </span>
    )),
  );
}
