"use client";

/**
 * Dot Board button, from Impeccable.
 *
 * A square button drawn like a small light board. Its face is a grid of tiny
 * round dots: every dot is dimmed down, and the dots that spell the label are
 * lit bright, so the words read like a sign made of lights. A thin straight
 * frame runs round it with a solid square on each of its four corners.
 *
 * In light mode the lit dots are near black on white; in dark mode they are
 * near white on black with a faint glow. Every color can be your own.
 *
 *   - When it first comes into view, the dim dots wake up and the label is
 *     written in column by column, left to right.
 *   - Hover: the dim dots sink further into the dark, slowly, so only the
 *     label stays lit. The frame never moves.
 *   - Click: a soft band of light rolls out across the dots from the spot you
 *     pressed. On a phone, pressing quiets the dots the same way and the tap
 *     sends the band from your finger. The keyboard sends it from the middle.
 *   - Change the label (like "Save" to "Saved") and the old words switch off
 *     quickly, then the new ones are written in, column by column.
 *   - A label too long for the button scrolls through it slowly, one dot at a
 *     time, like a real light board.
 *
 * In slow and calm, out fast: everything that appears eases in, everything
 * that leaves goes quickly.
 *
 * No packages: one canvas for the dots, drawn only while something moves.
 */

import { forwardRef, useEffect, useImperativeHandle, useRef, type ButtonHTMLAttributes, type CSSProperties, type ReactNode } from "react";

export type DotBoardButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  /** The lit dots and the frame. Any CSS color, including var(--…). Default: near black on a light fill, near white on a dark one. */
  color?: string;
  /** The button's fill. Any CSS color, including var(--…). Default: white in light mode, near black in dark mode. */
  background?: string;
};

/* ---------- tuning (the design: keep as written) ---------- */

const PITCH = 3; // px from one dot to the next
const DOT = 2; // px: the size of one dot
const INSET = 6; // px the dots keep from the frame
const PAD_COLS = 8; // dim columns on each side of the label, so the words have room to breathe
const HEIGHT = 50; // px: the button's height, room for 13 rows of dots (3 dim rows above and below the label)
const DIM = 0.09; // how bright an unlit dot is on a light fill
const DIM_DARK = 0.14; // and on a dark fill
const LIT = 0.92; // how bright a lit dot is at rest
const GLOW = 0.22; // the soft halo round each lit dot, on a dark fill only
const WAKE_MS = 520; // the dim dots wake up over this long when the button first shows
const WRITE_DELAY = 160; // ms after that the label starts being written
const WRITE_MS = 900; // the whole label is written in about this long, column by column
const COL_IN = 320; // ms each column takes to light up
const OUT_MS = 150; // ms the old label takes to switch off when the label changes
const HOVER_IN = 320; // ms: on hover the dim dots sink slowly...
const HOVER_OUT = 90; // ...and come back fast
const HUSH = 0.7; // how much of their brightness the dim dots lose on hover, so the label stands out alone
const SPEED = 0.32; // px per ms the click band rolls out
const LEAD = 18; // px: the band's soft front, so each dot it reaches lights up gently...
const TAIL = 5; // px: ...and its short back, so it switches off fast
const BAND = 0.6; // how much the band brightens the dim dots
const MAX_BANDS = 3; // quick clicks overlap, up to this many
const STEP_MS = 110; // ms per one dot step when a long label scrolls
const GAP_COLS = 10; // dim columns between the end of a scrolling label and its start again
const HOLD_MS = 1600; // ms a long label rests on its first letters before it starts to scroll
const FADE_COLS = 4; // a scrolling label fades out over this many columns at each side, never cut hard

/** Styles that can't be inline: frame, corners, hover, press, focus, disabled and reduced motion. */
const CSS = `
.idb { --idb-theme-bg: rgb(255 255 255); --idb-theme-ink: rgb(17 17 19); }
:is(.dark, [data-theme="dark"]) .idb { --idb-theme-bg: rgb(12 12 14); --idb-theme-ink: rgb(250 250 250); }
.idb { position: relative; display: inline-block; flex: none; box-sizing: border-box; width: var(--idb-w); max-width: 100%; height: ${HEIGHT}px; margin: 0; padding: 0; border: 0; border-radius: 0; vertical-align: middle; background: var(--idb-bg, var(--idb-theme-bg)); color: var(--idb-ink, var(--idb-auto-ink, var(--idb-theme-ink))); font: inherit; cursor: pointer; -webkit-tap-highlight-color: transparent; touch-action: manipulation; transition: width .46s cubic-bezier(.22,1,.36,1), scale .18s cubic-bezier(.23,1,.32,1); }
.idb-dots { position: absolute; inset: 0; width: 100%; height: 100%; pointer-events: none; }
.idb-frame { position: absolute; inset: 0; border: 1px solid currentColor; pointer-events: none; }
.idb-corner { position: absolute; width: 7px; height: 7px; background: currentColor; }
.idb-corner:nth-child(1) { top: -4px; left: -4px; }
.idb-corner:nth-child(2) { top: -4px; right: -4px; }
.idb-corner:nth-child(3) { bottom: -4px; right: -4px; }
.idb-corner:nth-child(4) { bottom: -4px; left: -4px; }
.idb-label { position: absolute; width: 1px; height: 1px; overflow: hidden; clip-path: inset(50%); white-space: nowrap; }
.idb:active:not(:disabled) { scale: .97; }
.idb:focus-visible { outline: 2px solid color-mix(in srgb, currentColor 40%, transparent); outline-offset: 9px; }
.idb:disabled { opacity: .45; cursor: not-allowed; }
@media (prefers-reduced-motion: reduce) { .idb { transition: none !important; } .idb:active:not(:disabled) { scale: 1; } }`;

/* ---------- the dot letters: 7 rows each, "#" is a lit dot ---------- */

const GLYPHS: Record<string, string> = {
  A: ".###.|#...#|#...#|#####|#...#|#...#|#...#",
  B: "####.|#...#|#...#|####.|#...#|#...#|####.",
  C: ".###.|#...#|#....|#....|#....|#...#|.###.",
  D: "####.|#...#|#...#|#...#|#...#|#...#|####.",
  E: "#####|#....|#....|####.|#....|#....|#####",
  F: "#####|#....|#....|####.|#....|#....|#....",
  G: ".###.|#...#|#....|#.###|#...#|#...#|.####",
  H: "#...#|#...#|#...#|#####|#...#|#...#|#...#",
  I: "###|.#.|.#.|.#.|.#.|.#.|###",
  J: "..###|...#.|...#.|...#.|...#.|#..#.|.##..",
  K: "#...#|#..#.|#.#..|##...|#.#..|#..#.|#...#",
  L: "#....|#....|#....|#....|#....|#....|#####",
  M: "#...#|##.##|#.#.#|#.#.#|#...#|#...#|#...#",
  N: "#...#|#...#|##..#|#.#.#|#..##|#...#|#...#",
  O: ".###.|#...#|#...#|#...#|#...#|#...#|.###.",
  P: "####.|#...#|#...#|####.|#....|#....|#....",
  Q: ".###.|#...#|#...#|#...#|#.#.#|#..#.|.##.#",
  R: "####.|#...#|#...#|####.|#.#..|#..#.|#...#",
  S: ".####|#....|#....|.###.|....#|....#|####.",
  T: "#####|..#..|..#..|..#..|..#..|..#..|..#..",
  U: "#...#|#...#|#...#|#...#|#...#|#...#|.###.",
  V: "#...#|#...#|#...#|#...#|#...#|.#.#.|..#..",
  W: "#...#|#...#|#...#|#.#.#|#.#.#|#.#.#|.#.#.",
  X: "#...#|#...#|.#.#.|..#..|.#.#.|#...#|#...#",
  Y: "#...#|#...#|.#.#.|..#..|..#..|..#..|..#..",
  Z: "#####|....#|...#.|..#..|.#...|#....|#####",
  "0": ".###.|#...#|#..##|#.#.#|##..#|#...#|.###.",
  "1": "..#..|.##..|..#..|..#..|..#..|..#..|.###.",
  "2": ".###.|#...#|....#|...#.|..#..|.#...|#####",
  "3": "####.|....#|....#|.###.|....#|....#|####.",
  "4": "...#.|..##.|.#.#.|#..#.|#####|...#.|...#.",
  "5": "#####|#....|####.|....#|....#|#...#|.###.",
  "6": "..##.|.#...|#....|####.|#...#|#...#|.###.",
  "7": "#####|....#|...#.|..#..|.#...|.#...|.#...",
  "8": ".###.|#...#|#...#|.###.|#...#|#...#|.###.",
  "9": ".###.|#...#|#...#|.####|....#|...#.|.##..",
  " ": "...|...|...|...|...|...|...",
  ".": ".|.|.|.|.|.|#",
  ",": "..|..|..|..|..|.#|#.",
  "!": "#|#|#|#|#|.|#",
  "?": ".###.|#...#|....#|...#.|..#..|.....|..#..",
  "'": "#|#|.|.|.|.|.",
  "’": "#|#|.|.|.|.|.",
  '"': "#.#|#.#|...|...|...|...|...",
  ":": ".|#|.|.|.|#|.",
  ";": "..|.#|..|..|..|.#|#.",
  "-": "....|....|....|####|....|....|....",
  "+": ".....|..#..|..#..|#####|..#..|..#..|.....",
  "=": ".....|.....|#####|.....|#####|.....|.....",
  "/": "....#|....#|...#.|..#..|.#...|#....|#....",
  "(": "..#|.#.|#..|#..|#..|.#.|..#",
  ")": "#..|.#.|..#|..#|..#|.#.|#..",
  "&": ".##..|#..#.|#.#..|.#...|#.#.#|#..#.|.##.#",
  "@": ".###.|#...#|#.###|#.#.#|#.###|#....|.####",
  "#": ".#.#.|.#.#.|#####|.#.#.|#####|.#.#.|.#.#.",
  "%": "##..#|##..#|...#.|..#..|.#...|#..##|#..##",
  "*": ".....|#.#.#|.###.|#####|.###.|#.#.#|.....",
  $: "..#..|.####|#.#..|.###.|..#.#|####.|..#..",
  _: ".....|.....|.....|.....|.....|.....|#####",
  "→": ".....|..#..|...#.|#####|...#.|..#..|.....",
};

/** How many dot columns a letter takes. Letters the board has no drawing for take 5 and are traced from the browser's font. */
const glyphWidth = (ch: string) => (GLYPHS[ch] ? GLYPHS[ch].indexOf("|") : 5);

/** The label in the board's letters: capitals only, like a real light board, with accents dropped ("é" shows as "E"). */
const boardText = (s: string) =>
  s.replace(/\s+/g, " ").trim().toUpperCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").normalize("NFC");

/** How many dot columns the whole label takes, with one dark column between letters. */
function textColumns(text: string) {
  const chars = Array.from(text);
  return chars.reduce((n, ch) => n + glyphWidth(ch), 0) + Math.max(0, chars.length - 1);
}

/** The label's plain words, for screen readers and the width, from text or simple elements. */
function plainText(node: ReactNode): string {
  if (node == null || typeof node === "boolean") return "";
  if (typeof node === "string" || typeof node === "number") return String(node);
  if (Array.isArray(node)) return node.map(plainText).join("");
  if (typeof node === "object" && "props" in node) return plainText((node.props as { children?: ReactNode }).children);
  return "";
}

/** Traces one letter the board has no drawing for from the browser's own font, into 5 by 7 dots. */
let tracer: CanvasRenderingContext2D | null = null;
function traceGlyph(ch: string) {
  tracer ??= document.createElement("canvas").getContext("2d", { willReadFrequently: true });
  const rows: string[] = [];
  if (!tracer) return ".....|.....|.....|.....|.....|.....|.....";
  const S = 4; // drawn 4 times larger, then each dot is the average of a 4 by 4 patch
  tracer.canvas.width = 5 * S;
  tracer.canvas.height = 7 * S;
  tracer.clearRect(0, 0, 5 * S, 7 * S);
  tracer.fillStyle = "#000";
  tracer.font = `700 ${8 * S}px system-ui, sans-serif`;
  tracer.textAlign = "center";
  tracer.textBaseline = "alphabetic";
  tracer.fillText(ch, 2.5 * S, 6.6 * S, 5 * S);
  const data = tracer.getImageData(0, 0, 5 * S, 7 * S).data;
  for (let y = 0; y < 7; y++) {
    let row = "";
    for (let x = 0; x < 5; x++) {
      let sum = 0;
      for (let v = 0; v < S; v++) for (let u = 0; u < S; u++) sum += data[((y * S + v) * 5 * S + x * S + u) * 4 + 3];
      row += sum / (S * S * 255) > 0.35 ? "#" : ".";
    }
    rows.push(row);
  }
  return rows.join("|");
}

/** The label as a grid of lit (1) and dark (0) dots, 7 rows tall. */
function bitmap(text: string) {
  const chars = Array.from(text);
  const cols = textColumns(text);
  const bits = new Uint8Array(cols * 7);
  let x = 0;
  chars.forEach((ch, k) => {
    const rows = (GLYPHS[ch] ?? traceGlyph(ch)).split("|");
    const gw = rows[0].length;
    for (let y = 0; y < 7; y++) for (let i = 0; i < gw; i++) if (rows[y][i] === "#") bits[y * cols + x + i] = 1;
    x += gw + (k < chars.length - 1 ? 1 : 0);
  });
  return { bits, cols };
}

/** True when a color reads as light, worked out by painting it, so any CSS color format works. */
let probe: CanvasRenderingContext2D | null = null;
function isLight(color: string) {
  probe ??= document.createElement("canvas").getContext("2d", { willReadFrequently: true });
  if (!probe) return false;
  probe.clearRect(0, 0, 1, 1);
  probe.fillStyle = "#000";
  probe.fillStyle = color;
  probe.fillRect(0, 0, 1, 1);
  const [r, g, b] = probe.getImageData(0, 0, 1, 1).data;
  const lin = (c: number) => ((c /= 255) <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4);
  return 0.2126 * lin(r) + 0.7152 * lin(g) + 0.0722 * lin(b) > 0.4;
}

const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const easeOut = (t: number) => 1 - (1 - t) ** 3; // arrives softly
const easeIn = (t: number) => t * t * t; // leaves quickly

type Layer = { bits: Uint8Array; cols: number; inAt: number; outAt: number; step: number };
type Band = { x: number; y: number; at: number; life: number };

/* ---------- the button ---------- */

export const DotBoardButton = forwardRef<HTMLButtonElement, DotBoardButtonProps>(function DotBoardButton(
  { color, background, type = "button", className, style, children, ...rest },
  ref,
) {
  const btnRef = useRef<HTMLButtonElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const api = useRef({ wake: () => {}, setText: (_t: string) => {} });
  useImperativeHandle(ref, () => btnRef.current!, []);

  const words = plainText(children);
  const text = boardText(words);
  // The width the label needs, worked out from the letters alone, so it is the same on the server and in the browser.
  const width = (textColumns(text) + PAD_COLS * 2 - 1) * PITCH + DOT + INSET * 2;

  const disabled = !!rest.disabled;
  const opts = useRef({ disabled });
  opts.current = { disabled };

  // A new label switches the old one off and writes the new one in.
  useEffect(() => api.current.setText(text), [text]);
  useEffect(() => api.current.wake(), [disabled, color, background]);

  // With no color set, the dots pick dark or light to read on the fill, and check again when the theme changes.
  useEffect(() => {
    const btn = btnRef.current;
    if (!btn) return;
    const apply = () => {
      btn.style.setProperty("--idb-auto-ink", isLight(getComputedStyle(btn).backgroundColor) ? "rgb(17 17 19)" : "rgb(250 250 250)");
      api.current.wake();
    };
    apply();
    const mo = new MutationObserver(apply);
    mo.observe(document.documentElement, { attributes: true, attributeFilter: ["class", "style", "data-theme"] });
    const mq = matchMedia("(prefers-color-scheme: dark)");
    mq.addEventListener("change", apply);
    return () => {
      mo.disconnect();
      mq.removeEventListener("change", apply);
    };
  }, [background]);

  useEffect(() => {
    const btn = btnRef.current, canvas = canvasRef.current;
    if (!btn || !canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const reduceMq = matchMedia("(prefers-reduced-motion: reduce)");
    let reduced = reduceMq.matches;

    let cw = 0, ch = 0, dpr = 1;
    let raf = 0, last = 0, level = 0, onScreen = false;
    let woke = -1; // when the dim dots woke up; -1 until the button is first on screen
    let hover = false, pressed = false, focused = false;
    let ink = "", glow = false, inkAt = -1e9;
    let bands: Band[] = [];
    let current = "";
    let layers: Layer[] = [];
    let lit = new Float32Array(0);

    const makeLayer = (t: string, inAt: number): Layer => {
      const { bits, cols } = bitmap(t);
      return { bits, cols, inAt, outAt: Infinity, step: clamp(WRITE_MS / Math.max(1, cols), 6, 22) };
    };

    const local = (e: { clientX: number; clientY: number }) => {
      const r = btn.getBoundingClientRect();
      const sx = btn.offsetWidth ? r.width / btn.offsetWidth || 1 : 1;
      const sy = btn.offsetHeight ? r.height / btn.offsetHeight || 1 : 1;
      return { x: (e.clientX - r.left) / sx, y: (e.clientY - r.top) / sy };
    };

    /** How lit column gx of a label is while it is being written in (0 to 1). */
    const written = (L: Layer, gx: number, now: number) => (reduced ? (now >= L.inAt ? 1 : 0) : easeOut(clamp((now - L.inAt - gx * L.step) / COL_IN)));
    /** How much of a label is left while it switches off (1 to 0). */
    const leaving = (L: Layer, now: number) => (now < L.outAt ? 1 : reduced ? 0 : 1 - easeIn(clamp((now - L.outAt) / OUT_MS)));

    /** Draws one frame and says whether anything is still moving. */
    const draw = (now: number) => {
      // The button's own size (offsetWidth ignores scaling), so it also works inside a scaled-down preview.
      const w = btn.offsetWidth, h = btn.offsetHeight;
      if (!w || !h) return false;
      const nd = Math.min(2, devicePixelRatio || 1);
      if (w !== cw || h !== ch || nd !== dpr) {
        cw = w; ch = h; dpr = nd;
        canvas.width = Math.round(cw * dpr);
        canvas.height = Math.round(ch * dpr);
      }
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, cw, ch);
      if (woke < 0) return false;

      // The color is read from the page now and then, so theme colors follow light and dark mode.
      if (now - inkAt > 250) {
        ink = getComputedStyle(btn).color;
        glow = isLight(ink);
        inkAt = now;
      }

      const cols = Math.max(1, Math.floor((w - INSET * 2 - DOT) / PITCH) + 1);
      const rows = Math.max(7, Math.floor((h - INSET * 2 - DOT) / PITCH) + 1);
      const ox = (w - ((cols - 1) * PITCH + DOT)) / 2, oy = (h - ((rows - 1) * PITCH + DOT)) / 2;
      const r0 = Math.floor((rows - 7) / 2);
      if (lit.length !== cols * rows) lit = new Float32Array(cols * rows);
      else lit.fill(0);

      let moving = false;

      // 1. The label: which dots are lit, and how much, while it is written in, switched off or scrolling.
      for (const L of layers) {
        const out = leaving(L, now);
        if (out <= 0) continue;
        if (out < 1) moving = true;
        const fits = L.cols <= cols - 2;
        let c0 = Math.floor((cols - L.cols) / 2), period = 0;
        if (!fits) {
          // Too long to fit: it scrolls through one dot at a time, starting from its first letter.
          period = L.cols + GAP_COLS;
          const since = now - (L.inAt + L.cols * L.step + COL_IN + HOLD_MS);
          const s = reduced || since < 0 ? 0 : Math.floor(since / STEP_MS) % period;
          c0 = FADE_COLS - s;
          if (!reduced) moving = true;
        }
        for (let gx = 0; gx < L.cols; gx++) {
          const f = written(L, gx, now) * out;
          if (f < 1 && now < L.inAt + L.cols * L.step + COL_IN) moving = true;
          if (f <= 0) continue;
          for (let copy = 0; copy < (fits ? 1 : 2); copy++) {
            const c = c0 + gx + copy * period;
            if (c < 0 || c >= cols) continue;
            // A scrolling label fades in and out at the sides instead of being cut off.
            const fc = fits ? f : f * clamp((c + 0.5) / FADE_COLS) * clamp((cols - c - 0.5) / FADE_COLS);
            if (fc <= 0) continue;
            for (let gy = 0; gy < 7; gy++) {
              if (!L.bits[gy * L.cols + gx]) continue;
              const k = (r0 + gy) * cols + c;
              if (fc > lit[k]) lit[k] = fc;
            }
          }
        }
      }

      // 2. The dots: dim everywhere, brighter near the pointer and where a click band passes, bright where the label is.
      const wake = reduced ? 1 : easeOut(clamp((now - woke) / WAKE_MS));
      if (wake < 1) moving = true;
      const dim = (glow ? DIM_DARK : DIM) * wake;
      const litA = LIT + (1 - LIT) * level;
      const hushed = dim * (1 - HUSH * level); // on hover the dim dots sink, so only the label is lit
      const R = DOT / 2;
      ctx.fillStyle = ink;
      for (let j = 0; j < rows; j++) {
        const y = oy + j * PITCH + R;
        for (let i = 0; i < cols; i++) {
          const x = ox + i * PITCH + R;
          let a = hushed;
          for (const b of bands) {
            const age = now - b.at;
            let v = 0.6;
            if (!reduced) {
              const d = Math.hypot(x - b.x, y - b.y) - SPEED * age; // > 0: the band hasn't reached this dot yet
              v = d > 0 ? Math.exp(-((d / LEAD) ** 2)) : Math.exp(-((d / TAIL) ** 2));
            }
            a += BAND * v * (1 - clamp(age / b.life)) * wake;
          }
          const l = lit[j * cols + i];
          if (l > 0) a = Math.max(a, l * litA);
          if (a < 0.01) continue;
          ctx.globalAlpha = Math.min(1, a);
          ctx.beginPath();
          ctx.arc(x, y, R, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      // 3. On a dark fill the lit dots glow softly, like real lights.
      if (glow) {
        for (let j = 0; j < rows; j++) {
          for (let i = 0; i < cols; i++) {
            const l = lit[j * cols + i];
            if (l <= 0) continue;
            ctx.globalAlpha = GLOW * l * (0.75 + 0.25 * level);
            ctx.beginPath();
            ctx.arc(ox + i * PITCH + R, oy + j * PITCH + R, R * 2.1, 0, Math.PI * 2);
            ctx.fill();
          }
        }
      }
      ctx.globalAlpha = 1;
      return moving || bands.length > 0;
    };

    const frame = (now: number) => {
      raf = 0;
      const dt = Math.min(50, last ? now - last : 16);
      last = now;
      const target = !opts.current.disabled && (hover || pressed || focused) ? 1 : 0;
      level += (target - level) * (1 - Math.exp(-dt / (target > level ? HOVER_IN : HOVER_OUT)));
      if (target ? level > 0.995 : level < 0.005) level = target;
      bands = bands.filter((b) => now - b.at < b.life);
      layers = layers.filter((L) => leaving(L, now) > 0);
      const moving = draw(now);
      // The loop runs only while something moves, the button is on screen and the tab is visible.
      if (onScreen && !document.hidden && (moving || level !== target)) raf = requestAnimationFrame(frame);
    };

    const wake = () => {
      if (!raf && onScreen && !document.hidden) {
        last = 0;
        raf = requestAnimationFrame(frame);
      }
    };

    const setText = (t: string) => {
      if (t === current) return;
      current = t;
      const now = performance.now();
      if (woke < 0) {
        // Not shown yet: it is written in when the button first comes into view.
        layers = [makeLayer(t, Infinity)];
        return;
      }
      // The old label switches off fast, then the new one is written in.
      for (const L of layers) if (L.outAt === Infinity) L.outAt = now;
      layers.push(makeLayer(t, reduced ? now : now + OUT_MS));
      inkAt = -1e9;
      wake();
    };
    api.current = { wake: () => ((inkAt = -1e9), wake()), setText };
    setText(text);

    const startBand = (x: number, y: number) => {
      if (opts.current.disabled || woke < 0) return;
      const w = btn.offsetWidth, h = btn.offsetHeight;
      const far = Math.max(Math.hypot(x, y), Math.hypot(w - x, y), Math.hypot(x, h - y), Math.hypot(w - x, h - y));
      // With reduced motion nothing travels: the dim dots brighten once, all together, and fade.
      bands.push({ x, y, at: performance.now(), life: reduced ? 420 : (far + LEAD * 2) / SPEED });
      if (bands.length > MAX_BANDS) bands.shift();
      wake();
    };

    const onEnter = (e: PointerEvent) => {
      if (e.pointerType === "touch") return;
      hover = true;
      wake();
    };
    const onLeave = () => {
      hover = false;
      pressed = false;
      wake();
    };
    const onDown = (e: PointerEvent) => {
      if (e.button !== 0 || opts.current.disabled) return;
      const at = local(e);
      if (e.pointerType === "touch") {
        pressed = true;
      }
      startBand(at.x, at.y);
    };
    const onUp = (e: PointerEvent) => {
      if (e.pointerType !== "touch") return;
      pressed = false;
      wake();
    };
    // Keyboard focus quiets the dim dots too, like hover. A mouse click doesn't count.
    const onFocus = () => {
      focused = btn.matches(":focus-visible");
      wake();
    };
    const onBlur = () => {
      focused = false;
      wake();
    };
    // Enter or Space on the keyboard: the band starts from the middle.
    const onClick = (e: MouseEvent) => {
      if (e.detail === 0) startBand(btn.offsetWidth / 2, btn.offsetHeight / 2);
    };
    const onVis = () => {
      if (document.hidden) {
        cancelAnimationFrame(raf);
        raf = 0;
      } else wake();
    };
    const onReduce = () => {
      reduced = reduceMq.matches;
      wake();
    };
    // The first time it comes on screen the dots wake up and the label is written in. Off screen, nothing is drawn.
    const io = new IntersectionObserver(([entry]) => {
      onScreen = entry.isIntersecting;
      if (onScreen) {
        if (woke < 0) {
          woke = performance.now();
          for (const L of layers) if (L.inAt === Infinity) L.inAt = reduced ? woke : woke + WRITE_DELAY;
        }
        wake();
      } else {
        cancelAnimationFrame(raf);
        raf = 0;
      }
    });
    io.observe(btn);
    // A resize (a new label width, a full-width layout) redraws, with reduced motion too.
    const ro = new ResizeObserver(() => wake());
    ro.observe(btn);

    btn.addEventListener("pointerenter", onEnter);
    btn.addEventListener("focus", onFocus);
    btn.addEventListener("blur", onBlur);
    btn.addEventListener("pointerleave", onLeave);
    btn.addEventListener("pointercancel", onLeave);
    btn.addEventListener("pointerdown", onDown);
    btn.addEventListener("pointerup", onUp);
    btn.addEventListener("click", onClick);
    document.addEventListener("visibilitychange", onVis);
    reduceMq.addEventListener("change", onReduce);

    return () => {
      cancelAnimationFrame(raf);
      raf = 0;
      api.current = { wake: () => {}, setText: () => {} };
      io.disconnect();
      ro.disconnect();
      reduceMq.removeEventListener("change", onReduce);
      btn.removeEventListener("pointerenter", onEnter);
      btn.removeEventListener("focus", onFocus);
      btn.removeEventListener("blur", onBlur);
      btn.removeEventListener("pointerleave", onLeave);
      btn.removeEventListener("pointercancel", onLeave);
      btn.removeEventListener("pointerdown", onDown);
      btn.removeEventListener("pointerup", onUp);
      btn.removeEventListener("click", onClick);
      document.removeEventListener("visibilitychange", onVis);
    };
    // The label is handed over through setText, so the loop is set up once.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <>
      <style>{CSS}</style>
      <button
        ref={btnRef}
        type={type}
        className={className ? `idb ${className}` : "idb"}
        style={
          {
            "--idb-w": `${width}px`,
            ...(color ? { "--idb-ink": color } : null),
            ...(background ? { "--idb-bg": background } : null),
            ...style,
          } as CSSProperties
        }
        {...rest}
      >
        <canvas ref={canvasRef} className="idb-dots" width={0} height={0} aria-hidden="true" />
        <span className="idb-frame" aria-hidden="true">
          <span className="idb-corner" />
          <span className="idb-corner" />
          <span className="idb-corner" />
          <span className="idb-corner" />
        </span>
        <span className="idb-label">{words}</span>
      </button>
    </>
  );
});
