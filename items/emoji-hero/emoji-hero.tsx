"use client";

/**
 * Emoji Hero, from Impeccable.
 *
 * A centred hero section whose headline plays with its own letters. When it
 * first comes on screen, 10 random letters turn into an emoji one by one, hold
 * for a moment, then turn back into their letter. After that, every letter you
 * point at turns into an emoji, and turns back the moment the pointer leaves it.
 *
 *   - Give it `images` (your own pictures, like faces or product shots) and the
 *     letters turn into those, cropped round, instead of emojis.
 *   - With no `images`, it picks from 25 emojis (or your own `emojis`).
 *   - On phones there is no hover: a tap turns a letter for a moment instead.
 *
 * An emoji grows in slowly over its letter while the letter fades away, and
 * leaves fast. The letters never move, so the line never shifts under the
 * pointer and nothing around the hero is pushed.
 *
 * Screen readers read the headline as plain text. The opening runs only once it
 * is on screen and the tab is open; with reduced motion there is no opening and
 * a letter simply fades to its emoji.
 *
 * No packages. Colors come from the page's own theme variables
 * (--foreground / --background, else --fg / --bg), so it follows light and dark mode.
 */

import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type CSSProperties,
  type ElementType,
  type PointerEvent,
  type ReactNode,
} from "react";

export type EmojiHeroProps = {
  /** The headline. Plain text; "\n" starts a new line. */
  title?: string;
  /** The line under the headline. null hides it. */
  description?: ReactNode;
  /** Your own pictures (URLs). When you give some, the letters turn into these, cropped round, instead of emojis. */
  images?: string[];
  /** The emojis to pick from when there are no images. Defaults to 25 mixed ones. */
  emojis?: string[];
  /** How many random letters turn, one by one, when it first comes on screen. 0 skips the opening. */
  count?: number;
  /** Letters turn into an emoji while the pointer is on them (a tap on phones). */
  hover?: boolean;
  /** The heading tag: h1 for the top of a page (default), h2 lower down. */
  as?: "h1" | "h2";
  /** Your buttons, social proof or anything else, under the description. */
  children?: ReactNode;
  className?: string;
  style?: CSSProperties;
};

export const EMOJI_HERO_EMOJIS = [
  "✨", "🎨", "🚀", "💜", "🔥", "🌈", "🍕", "🎧", "🧠", "💡",
  "🌸", "🎉", "🪄", "🦄", "🍩", "⚡", "🌙", "🎈", "🧩", "🌊",
  "🍓", "🎮", "🪐", "🌻", "📸",
];

/* Timing. Things come in slow and calm and leave fast. */
const START = 450; // ms after it comes on screen before the first letter turns
const STEP = 240; // ms between one letter and the next in the opening
const HOLD = 950; // ms each opening letter stays an emoji
const TAP = 950; // ms a tapped letter stays an emoji on phones

const CSS = `
:where(.eh) {
  --eh-fg: var(--foreground, var(--fg, #0a0a0a));
  --eh-bg: var(--background, var(--bg, #ffffff));
  container-type: inline-size;
  display: flex; flex-direction: column; align-items: center; justify-content: center;
  padding: clamp(3.5rem, 11cqi, 7rem) 1.25rem;
  text-align: center; color: var(--eh-fg);
}
:where(.eh) * { box-sizing: border-box; }
.eh-h {
  margin: 0; max-width: 100%;
  font-size: clamp(2.25rem, 8.4cqi, 5.25rem); font-weight: 600; line-height: 1.04;
  letter-spacing: -0.03em; color: var(--eh-fg); text-wrap: balance; overflow-wrap: anywhere;
}
.eh-sr { position: absolute; width: 1px; height: 1px; margin: -1px; padding: 0; overflow: hidden; clip: rect(0 0 0 0); white-space: nowrap; border: 0; }
/* Each letter stays plain inline text, so the font keeps its spacing and the line wraps as normal. */
.eh-c { position: relative; }
.eh-l { display: inline; transition: opacity 340ms cubic-bezier(.16,1,.3,1), filter 340ms cubic-bezier(.16,1,.3,1); }
.eh-g {
  position: absolute; left: 50%; top: 54%; z-index: 1;
  width: 0.92em; height: 0.92em; margin: -0.46em 0 0 -0.46em;
  display: flex; align-items: center; justify-content: center;
  font-size: 1em; line-height: 1; letter-spacing: 0; font-weight: 400;
  pointer-events: none; user-select: none;
  opacity: 0; transform: translateY(0.06em) scale(0.3) rotate(calc(var(--eh-r, 0deg) * -2)); filter: blur(4px);
  transition: opacity 170ms cubic-bezier(.4,0,1,1), transform 200ms cubic-bezier(.4,0,1,1), filter 170ms linear;
}
.eh-g > span {
  font-family: "Apple Color Emoji", "Segoe UI Emoji", "Noto Color Emoji", sans-serif;
  font-size: 0.86em; line-height: 1;
  filter: drop-shadow(0 0.05em 0.07em rgb(0 0 0 / .16));
}
.eh-g > img {
  display: block; width: 0.84em; height: 0.84em; border-radius: 999px; object-fit: cover;
  box-shadow: 0 0 0 0.035em var(--eh-bg), 0 0.06em 0.14em rgb(0 0 0 / .18);
  outline: 1px solid rgb(0 0 0 / .08); outline-offset: -1px;
}
.eh-c[data-on] .eh-l { opacity: 0; filter: blur(3px); transition: opacity 160ms cubic-bezier(.4,0,1,1), filter 160ms linear; }
.eh-c[data-on] .eh-g {
  opacity: 1; transform: translateY(0) scale(1) rotate(var(--eh-r, 0deg)); filter: blur(0);
  transition: opacity 300ms cubic-bezier(.16,1,.3,1), transform 560ms cubic-bezier(.2,1.25,.4,1), filter 360ms cubic-bezier(.16,1,.3,1);
}
:is(.dark, [data-theme="dark"]) .eh-g > span { filter: drop-shadow(0 0.05em 0.08em rgb(0 0 0 / .5)); }
:is(.dark, [data-theme="dark"]) .eh-g > img { box-shadow: 0 0 0 0.035em var(--eh-bg), 0 0.06em 0.16em rgb(0 0 0 / .55); outline-color: rgb(255 255 255 / .1); }
.eh-p {
  margin: 1.5rem 0 0; max-width: 32rem;
  font-size: clamp(1rem, 2cqi, 1.1875rem); line-height: 1.6; letter-spacing: -0.005em;
  color: color-mix(in oklab, var(--eh-fg) 66%, var(--eh-bg)); text-wrap: pretty;
}
.eh-a { margin-top: 2.25rem; display: flex; flex-wrap: wrap; align-items: center; justify-content: center; gap: 0.75rem 1rem; }
@media (prefers-reduced-motion: reduce) {
  .eh-l, .eh-c[data-on] .eh-l { filter: none; transition: opacity 150ms linear; }
  .eh-g, .eh-c[data-on] .eh-g { transform: none; filter: none; transition: opacity 150ms linear; }
}
`;

/** One letter's glyph. It stays after the letter turns back (on: false), so a leaving glyph never changes mid-fade. */
type Shown = { glyph: number; tilt: number; on: boolean };

export function EmojiHero({
  title = "Make something\nfor humans",
  description = "A headline that plays back. Point at any letter.",
  images,
  emojis = EMOJI_HERO_EMOJIS,
  count = 10,
  hover = true,
  as = "h1",
  children,
  className,
  style,
}: EmojiHeroProps) {
  const Heading = as as ElementType;
  const pictures = images && images.length > 0 ? images : null;
  const pool = pictures ?? (emojis.length > 0 ? emojis : EMOJI_HERO_EMOJIS);
  const poolSize = pool.length;

  // The headline as lines of letters, each with its own number (spaces get none).
  const lines = useMemo(() => {
    let n = 0;
    return title.split("\n").map((line) =>
      Array.from(line).map((ch) => ({ ch, i: /\s/.test(ch) ? -1 : n++ })),
    );
  }, [title]);
  const letters = useMemo(() => lines.reduce((sum, l) => sum + l.filter((c) => c.i >= 0).length, 0), [lines]);

  // Which letters show a glyph right now, and which glyph. A letter is on while
  // the opening holds it or the pointer is on it.
  const [shown, setShown] = useState<Record<number, Shown>>({});
  const opening = useRef(new Set<number>());
  const pointed = useRef(new Set<number>());
  const last = useRef(new Map<number, number>());
  // Pictures that failed to load are never picked, so a broken link never shows an empty circle.
  const broken = useRef(new Set<number>());
  const timers = useRef(new Set<number>());
  const root = useRef<HTMLElement>(null);

  const later = useCallback((fn: () => void, ms: number) => {
    const id = window.setTimeout(() => {
      timers.current.delete(id);
      fn();
    }, ms);
    timers.current.add(id);
  }, []);

  const turnOn = useCallback(
    (i: number) => {
      setShown((prev) => {
        if (prev[i]?.on) return prev;
        // A glyph that isn't showing elsewhere, and not the one this letter showed last time.
        const busy = new Set(Object.values(prev).filter((s) => s.on).map((s) => s.glyph));
        const before = last.current.get(i);
        const free: number[] = [];
        const ok = (g: number) => !broken.current.has(g);
        for (let g = 0; g < poolSize; g++) if (ok(g) && !busy.has(g) && g !== before) free.push(g);
        const from = free.length > 0 ? free : Array.from({ length: poolSize }, (_, g) => g).filter((g) => ok(g) && g !== before);
        if (from.length === 0) return prev;
        const glyph = from[Math.floor(Math.random() * from.length)];
        last.current.set(i, glyph);
        return { ...prev, [i]: { glyph, tilt: Math.round((Math.random() * 2 - 1) * 9), on: true } };
      });
    },
    [poolSize],
  );

  const turnOff = useCallback((i: number) => {
    if (opening.current.has(i) || pointed.current.has(i)) return;
    setShown((prev) => {
      const s = prev[i];
      if (!s?.on) return prev;
      return { ...prev, [i]: { ...s, on: false } };
    });
  }, []);

  // A new set of glyphs or a new headline starts clean. Keyed on the content, so an
  // inline array passed on every render doesn't reset it.
  const poolKey = pool.join("\u0000");
  useEffect(() => {
    setShown({});
    last.current.clear();
  }, [poolKey, title]);

  // Load the pictures before they are needed, so none turns in empty.
  const picturesKey = pictures ? poolKey : "";
  useEffect(() => {
    if (!picturesKey) return;
    broken.current.clear();
    picturesKey.split("\u0000").forEach((src, g) => {
      const img = new Image();
      img.decoding = "async";
      img.onerror = () => broken.current.add(g);
      img.src = src;
    });
  }, [picturesKey]);

  // The opening: once it is on screen and the tab is open, `count` random letters
  // turn one by one and each turns back after HOLD.
  useEffect(() => {
    const el = root.current;
    const howMany = Math.min(Math.max(0, Math.round(count)), letters);
    if (!el || howMany === 0) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let started = false;
    let seen = false;
    const set = opening.current;
    const start = () => {
      if (started || !seen || document.hidden) return;
      started = true;
      io.disconnect();
      const order = Array.from({ length: letters }, (_, k) => k);
      for (let k = order.length - 1; k > 0; k--) {
        const j = Math.floor(Math.random() * (k + 1));
        [order[k], order[j]] = [order[j], order[k]];
      }
      // Letters that turn close together in time never sit side by side, so two emojis don't pile up on one spot.
      const picked: number[] = [];
      const rest = [...order];
      while (picked.length < howMany && rest.length > 0) {
        const recent = picked.slice(-4);
        let at = rest.findIndex((i) => recent.every((r) => Math.abs(r - i) > 1));
        if (at < 0) at = 0;
        picked.push(rest.splice(at, 1)[0]);
      }
      picked.forEach((i, k) => {
        later(() => {
          set.add(i);
          turnOn(i);
          later(() => {
            set.delete(i);
            turnOff(i);
          }, HOLD);
        }, START + k * STEP);
      });
    };
    const io = new IntersectionObserver(
      ([entry]) => {
        seen = entry.isIntersecting;
        start();
      },
      { threshold: 0.35 },
    );
    io.observe(el);
    const onVis = () => start();
    document.addEventListener("visibilitychange", onVis);
    const all = timers.current;
    return () => {
      io.disconnect();
      document.removeEventListener("visibilitychange", onVis);
      for (const id of all) window.clearTimeout(id);
      all.clear();
      const was = [...set];
      set.clear();
      was.forEach(turnOff);
    };
  }, [count, letters, later, turnOn, turnOff]);

  // The pointer. Touch has no hover, so a tap turns a letter for a moment instead.
  const onEnter = (i: number) => (e: PointerEvent) => {
    if (!hover || e.pointerType === "touch") return;
    pointed.current.add(i);
    turnOn(i);
  };
  const onLeave = (i: number) => (e: PointerEvent) => {
    if (e.pointerType === "touch") return;
    pointed.current.delete(i);
    turnOff(i);
  };
  const onDown = (i: number) => (e: PointerEvent) => {
    if (!hover || e.pointerType !== "touch") return;
    if (pointed.current.has(i)) return;
    pointed.current.add(i);
    turnOn(i);
    later(() => {
      pointed.current.delete(i);
      turnOff(i);
    }, TAP);
  };

  // Hovering stops as soon as the pointer leaves the page or the tab is hidden.
  useEffect(() => {
    const clear = () => {
      const was = [...pointed.current];
      pointed.current.clear();
      was.forEach(turnOff);
    };
    window.addEventListener("blur", clear);
    document.addEventListener("visibilitychange", clear);
    return () => {
      window.removeEventListener("blur", clear);
      document.removeEventListener("visibilitychange", clear);
    };
  }, [turnOff]);

  return (
    <section ref={root} className={["eh", className].filter(Boolean).join(" ")} style={style}>
      <style>{CSS}</style>
      <Heading className="eh-h">
        <span className="eh-sr">{title.replace(/\n/g, " ")}</span>
        <span aria-hidden="true">
          {lines.map((line, l) => (
            <span key={l}>
              {l > 0 && <br />}
              {line.map(({ ch, i }, k) => {
                if (i < 0) return ch;
                const s = shown[i];
                return (
                  <span
                    key={k}
                    className="eh-c"
                    data-on={s?.on ? "" : undefined}
                    onPointerEnter={onEnter(i)}
                    onPointerLeave={onLeave(i)}
                    onPointerDown={onDown(i)}
                  >
                    <span className="eh-l">{ch}</span>
                    <Glyph pool={pool} pictures={!!pictures} shown={s} />
                  </span>
                );
              })}
            </span>
          ))}
        </span>
      </Heading>
      {description != null && <p className="eh-p">{description}</p>}
      {children != null && <div className="eh-a">{children}</div>}
    </section>
  );
}

/** The emoji or picture over one letter. */
function Glyph({ pool, pictures, shown: s }: { pool: string[]; pictures: boolean; shown?: Shown }) {
  const value = s ? pool[s.glyph % pool.length] : undefined;
  return (
    <span className="eh-g" style={s ? ({ "--eh-r": `${s.tilt}deg` } as CSSProperties) : undefined}>
      {value == null ? null : pictures ? <img src={value} alt="" draggable={false} /> : <span>{value}</span>}
    </span>
  );
}
