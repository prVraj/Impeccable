"use client";

/**
 * Scan Upload, from Impeccable.
 *
 * An image upload that scans what you give it. The picture first lands as a loose
 * weave of colored pixels that drifts like water. A glass bar goes down and up over
 * the pixels a few times. Then, on its last way down, the real picture appears behind
 * it, pixel by pixel.
 *
 * Give `onScan` a promise (your upload, your AI call) and the bar keeps scanning until
 * it is done. The picture always comes last.
 *
 * No packages: two canvases (the pixels, and the picture coming through) and plain CSS.
 * Both are see-through, so it sits on any background. It only draws while it scans,
 * is on screen and the tab is visible.
 * Icons are from Hugeicons (free set, MIT, hugeicons.com), copied in as SVG.
 */

import { useEffect, useId, useLayoutEffect, useRef, useState, type CSSProperties, type DragEvent, type ReactNode } from "react";

export type ScanUploadLabels = {
  /** Shown in the empty field while a file is dragged over it. */
  drop?: ReactNode;
  /** Names of the buttons on the picture (screen readers and tooltip). */
  again?: string;
  replace?: string;
  remove?: string;
  cancel?: string;
  /** Read out by screen readers when a scan starts and ends. */
  scanning?: string;
  scanned?: string;
  /** Short notes, shown for 4 seconds. */
  typeError?: ReactNode;
  sizeError?: ReactNode;
  openError?: ReactNode;
  scanError?: ReactNode;
};

export type ScanUploadProps = {
  /** Runs when a scan starts. Return a promise and the bar keeps scanning until it settles; if it fails, the field says so. */
  onScan?: (file: File | null, url: string) => unknown;
  /** Runs when a scan has ended and the whole picture shows. */
  onDone?: (file: File | null) => void;
  /** Called with the picked file, or null after Remove or Cancel. */
  onChange?: (file: File | null) => void;
  /** A picture to scan right away, like a pasted link or a sample. Every new value starts a new scan. */
  src?: string | null;
  /** A picture that is already there, shown without a scan. */
  defaultSrc?: string | null;
  /** Alt text for the picture. */
  alt?: string;
  /** Two colors for the pixels and the bar: top and bottom of the picture. Any CSS colors or var(--…). */
  colors?: [string, string];
  /** Size of one pixel, in px, 2 to 12. Default: 3. */
  pixel?: number;
  /** How often the bar scans the pixels, down and up, before it shows the picture: 0 to 10. Default: 2. */
  scans?: number;
  /** How long the last way down takes, the one that shows the picture, in ms, 800 to 8000. The scans before it go quicker. Default: 2200. */
  duration?: number;
  /** Which files to take, like the `accept` of a file input. Always images. */
  accept?: string;
  /** Largest file in bytes. Default 10 MB. */
  maxSize?: number;
  /** Shape of the field, as a CSS aspect-ratio. The picture fits inside, never cropped. Default: "1 / 1". */
  aspectRatio?: string;
  /** Corner radius of the field. Any CSS length or var(--…). */
  radius?: string;
  /** Background of the field. Any CSS background or var(--…). Default: none, so the page shows through. */
  background?: string;
  /** Big line in the empty field. */
  title?: ReactNode;
  /** Small line under it. Default names the size limit. */
  hint?: ReactNode;
  /** The other short texts. */
  labels?: ScanUploadLabels;
  /** Form field name, so the picked file is sent with a normal form. */
  name?: string;
  className?: string;
  style?: CSSProperties;
};

/* ---------- the design: keep as written ---------- */

type RGB = [number, number, number];

const INK = { light: ["#481de8", "#1f9cf0"], dark: ["#7a5cff", "#58d0ff"] }; // the pixels, top and bottom of the picture
const COME_MS = 1000; // the pixels gather, from the top down
const BAR_WAIT_MS = 420; // then the bar comes in...
const BAR_IN_MS = 680; // ...growing out from its middle
const HOLD_MS = 260; // and rests a moment before it moves
const SCAN_SHARE = 0.55; // a scan over the pixels is quicker than the last way down
const TURN_MS = 90; // the bar's short rest where it turns around
const TRAIL_MS = 760; // how long pixels stay lit after the bar has passed them
const OPEN_MS = 420; // how long the pixels take to let go of the picture behind the bar
const OUT_MS = 260; // the bar leaves
const LEAVE_MS = 260; // a removed or replaced picture leaves
const CORNER = 12; // the corners of the picture, in px; smaller on a small picture
const GAP = 1.25; // the bar rests this many times its own height outside the picture
const BEAM = 54; // how far the light of the bar reaches over the pixels
const DETAIL = 1.1; // how much the small details of the picture are lifted
const SOFT = 0.16; // how softly a single pixel turns on and off
const STILL_MS = 700; // reduced motion: the pixels stand still this long, then fade
const NOTE_MS = 4000;
const MIN_RATIO = 1 / 3; // the tallest and widest picture; beyond these it is cropped a little
const MAX_RATIO = 3;

const SLOW_OUT = "cubic-bezier(.22,1,.36,1)";
const FAST_IN = "cubic-bezier(.5,0,.9,.4)";

/** An 8 x 8 order for the pixels, so they come and go as an even weave and never as noise. */
const WEAVE = (() => {
  let m = [[0]];
  while (m.length < 8) {
    const n = m.length;
    m = Array.from({ length: n * 2 }, (_, y) =>
      Array.from({ length: n * 2 }, (_, x) => 4 * m[y % n][x % n] + (y < n ? (x < n ? 0 : 2) : x < n ? 3 : 1)),
    );
  }
  return m.flat().map((v) => (v + 0.5) / 64);
})();

const CSS_TEXT = `
.isc { position: relative; width: 100%; max-width: 420px; }
.isc :where(button) { all: unset; box-sizing: border-box; cursor: pointer; -webkit-tap-highlight-color: transparent; }
.isc-field { position: relative; isolation: isolate; box-sizing: border-box; border-radius: var(--isc-radius); background: var(--isc-field); }
.isc-field::before { content: ""; position: absolute; inset: 0; border-radius: inherit; border: 1.5px dashed color-mix(in oklab, currentColor 20%, transparent); opacity: 1; transition: opacity .5s ${SLOW_OUT}, border-color .3s ${SLOW_OUT}; pointer-events: none; }
.isc-field[data-filled="true"]::before { opacity: 0; transition-duration: .2s, .3s; }
.isc-field[data-drag="true"]::before { opacity: 1; border-color: var(--isc-accent); }
.isc .isc-empty { position: absolute; inset: 0; border-radius: inherit; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 4px; padding: 16px; text-align: center; transition: opacity .6s ${SLOW_OUT}, visibility 0s; }
.isc-field[data-filled="true"] .isc-empty { opacity: 0; visibility: hidden; transition: opacity .2s ${FAST_IN}, visibility 0s .2s; }
.isc-empty:focus-visible { box-shadow: inset 0 0 0 2px var(--isc-accent); }
.isc-icon { margin-bottom: 10px; color: color-mix(in oklab, currentColor 58%, transparent); transition: transform .5s ${SLOW_OUT}, color .3s; }
.isc-field[data-drag="true"] .isc-icon { transform: translateY(-4px); color: var(--isc-accent); }
.isc-title { font-size: 15px; font-weight: 500; line-height: 22px; text-wrap: balance; }
.isc-hint { font-size: 13px; line-height: 18px; color: color-mix(in oklab, currentColor 62%, transparent); text-wrap: balance; }
.isc-well { position: absolute; inset: clamp(14px, 8cqi, 34px) clamp(14px, 7.6cqi, 32px); container-type: size; display: grid; place-items: center; pointer-events: none; }
.isc-pic { position: relative; width: min(100cqw, 100cqh * var(--isc-ratio)); aspect-ratio: var(--isc-ratio); pointer-events: auto; transition: transform .4s ${SLOW_OUT}; }
.isc-field[data-drag="true"] .isc-pic { transform: scale(.98); }
.isc-clip { position: absolute; inset: 0; overflow: hidden; }
.isc-img { position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover; display: block; }
.isc-img[data-wait="true"] { opacity: 0; }
.isc-view { position: absolute; inset: 0; width: 100%; height: 100%; display: block; pointer-events: none; }
.isc-canvas { position: absolute; left: 0; top: 0; display: block; image-rendering: pixelated; pointer-events: none; }
.isc-bar { --h: clamp(6px, 4.4cqi, 12px); position: absolute; left: calc(var(--h) * -1.35); right: calc(var(--h) * -1.35); top: calc(var(--h) / -2); height: var(--h); border-radius: 999px; opacity: 0; pointer-events: none; will-change: transform; color: var(--isc-accent); background: linear-gradient(180deg, color-mix(in oklab, currentColor 72%, transparent), color-mix(in oklab, currentColor 88%, transparent)); -webkit-backdrop-filter: blur(3px) saturate(1.4); backdrop-filter: blur(3px) saturate(1.4); box-shadow: inset 0 0 0 1px color-mix(in oklab, currentColor 60%, rgba(255,255,255,.55)), inset 0 1.5px 1px rgba(255,255,255,.42), 0 6px 18px -4px color-mix(in oklab, currentColor 55%, transparent), 0 2px 5px -1px rgba(0,0,0,.22); }
.isc-tools { position: absolute; right: 8px; bottom: 8px; z-index: 2; display: flex; gap: 2px; padding: 3px; border-radius: 999px; background: rgba(10,10,12,.6); -webkit-backdrop-filter: blur(10px); backdrop-filter: blur(10px); opacity: 0; transform: translateY(4px); transition: opacity .16s ${FAST_IN}, transform .16s ${FAST_IN}; }
.isc-tools:has(:focus-visible) { opacity: 1; transform: none; transition: opacity .32s ${SLOW_OUT}, transform .32s ${SLOW_OUT}; }
@media (hover: hover) {
  .isc-field:hover .isc-tools { opacity: 1; transform: none; transition: opacity .32s ${SLOW_OUT}, transform .32s ${SLOW_OUT}; }
  .isc-empty:hover .isc-icon { transform: translateY(-2px); }
  .isc .isc-tool:hover { background: rgba(255,255,255,.18); }
}
@media (hover: none) {
  .isc-tools { opacity: 1; transform: none; transition: opacity .4s ${SLOW_OUT}, transform .4s ${SLOW_OUT}; }
  .isc-pic[data-state="scanning"]:not([data-long]) .isc-tools { opacity: 0; pointer-events: none; }
}
.isc .isc-tool { position: relative; width: 28px; height: 28px; display: grid; place-items: center; border-radius: 999px; color: #fff; transition: background-color .15s, transform .15s ${SLOW_OUT}; }
.isc-tool::after { content: ""; position: absolute; inset: -6px 0; }
.isc-tool:active { transform: scale(.92); }
.isc-tool:focus-visible { box-shadow: 0 0 0 2px rgba(255,255,255,.85); }
.isc-note { position: absolute; left: 50%; bottom: 12px; z-index: 3; box-sizing: border-box; width: max-content; max-width: calc(100% - 24px); padding: 7px 14px; border-radius: 16px; background: rgba(10,10,12,.82); color: #fff; font-size: 13px; line-height: 18px; text-align: center; overflow-wrap: anywhere; pointer-events: none; transform: translateX(-50%); animation: isc-note .42s ${SLOW_OUT} both; }
@keyframes isc-note { from { opacity: 0; transform: translate(-50%, 8px); } }
.isc-hidden { position: absolute; width: 1px; height: 1px; overflow: hidden; clip-path: inset(50%); white-space: nowrap; opacity: 0; pointer-events: none; }
.isc-probe { position: absolute; width: 0; height: 0; overflow: hidden; visibility: hidden; }
/* Small fields: only the icon and the title, and a tighter margin. */
@container isc (max-width: 220px) {
  .isc-title { font-size: 13px; line-height: 17px; }
  .isc-hint { display: none; }
  .isc-icon { width: 22px; height: 22px; margin-bottom: 4px; }
  .isc-tools { right: 4px; bottom: 4px; }
  .isc .isc-tool { width: 24px; height: 24px; }
}
@media (prefers-reduced-motion: reduce) {
  .isc-field, .isc-field *, .isc-field::before { transition-duration: .01s !important; transition-delay: 0s !important; }
  .isc-field[data-drag="true"] .isc-pic, .isc-field[data-drag="true"] .isc-icon { transform: none; }
  .isc-note { animation: none; }
}`;

/* ---------- small helpers ---------- */

const clamp = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v));
const smooth = (t: number) => {
  t = clamp(t, 0, 1);
  return t * t * (3 - 2 * t);
};
const easeOut = (t: number) => 1 - (1 - clamp(t, 0, 1)) ** 4;
/** The bar's walk: slow to leave, slow to land, and even in between. */
const walk = (t: number) => {
  t = clamp(t, 0, 1);
  return t < 0.5 ? 0.5 * (2 * t) ** 2.7 : 1 - 0.5 * (2 - 2 * t) ** 2.7;
};
const mix = (a: RGB, b: RGB, t: number): RGB => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
const num = (v: unknown, fallback: number, lo: number, hi: number) =>
  typeof v === "number" && Number.isFinite(v) ? clamp(v, lo, hi) : fallback;
const isThenable = (v: unknown): v is PromiseLike<unknown> => !!v && typeof (v as { then?: unknown }).then === "function";
const isLight = (color: string) => {
  const [r = 0, g = 0, b = 0] = (color.match(/[\d.]+/g) ?? []).map(Number);
  // Modern formats like oklab(0.98 …) give the lightness first, from 0 to 1.
  return /^(oklab|oklch|lab|lch)/.test(color) ? r > (r > 1 ? 55 : 0.55) : 0.299 * r + 0.587 * g + 0.114 * b > (/^color/.test(color) ? 0.55 : 140);
};
/** The average of what is around each pixel, n pixels to every side. */
function around(from: Float32Array, cols: number, rows: number, n: number) {
  const pass = (a: Float32Array, len: number, lines: number, stepIn: number, stepOut: number) => {
    const out = new Float32Array(a.length);
    for (let line = 0; line < lines; line++) {
      const at = (i: number) => a[line * stepOut + clamp(i, 0, len - 1) * stepIn];
      let sum = 0;
      for (let i = -n; i <= n; i++) sum += at(i);
      for (let i = 0; i < len; i++) {
        out[line * stepOut + i * stepIn] = sum / (n * 2 + 1);
        sum += at(i + n + 1) - at(i - n);
      }
    }
    return out;
  };
  return pass(pass(from, cols, rows, 1, cols), rows, cols, cols, 1);
}
const prefersStill = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/** Loads a picture so its pixels can be read. A site that doesn't allow that still shows, with an even weave. */
async function loadPicture(url: string): Promise<{ image: HTMLImageElement; readable: boolean }> {
  const open = (cors: boolean) =>
    new Promise<HTMLImageElement>((done, fail) => {
      const image = new Image();
      if (cors) image.crossOrigin = "anonymous";
      image.onload = () => done(image);
      image.onerror = () => fail(new Error("The picture could not be opened."));
      image.src = url;
    });
  const away = /^https?:/i.test(url) && new URL(url).origin !== location.origin;
  if (!away) return { image: await open(false), readable: true };
  try {
    return { image: await open(true), readable: true };
  } catch {
    return { image: await open(false), readable: false };
  }
}

const ratioOf = (image: HTMLImageElement) =>
  image.naturalWidth && image.naturalHeight ? clamp(image.naturalWidth / image.naturalHeight, MIN_RATIO, MAX_RATIO) : 1;

/** Does the file match an `accept` list like "image/*" or "image/png,.webp"? Always images only. */
function accepts(file: File, accept: string) {
  if (!file.type.startsWith("image/")) return false;
  const name = file.name.toLowerCase();
  return accept
    .split(",")
    .map((t) => t.trim().toLowerCase())
    .filter(Boolean)
    .some((t) => (t.startsWith(".") ? name.endsWith(t) : t.endsWith("/*") ? file.type.startsWith(t.slice(0, -1)) : file.type === t));
}

function formatSize(bytes: number) {
  const mb = bytes / (1024 * 1024);
  return mb >= 1 ? `${Math.round(mb * 10) / 10} MB` : `${Math.round(bytes / 1024)} KB`;
}

/* ---------- the scan ---------- */

type Look = { dark: boolean; top: RGB; bottom: RGB };
type Options = { pixel: number; duration: number; scans: number };
type Phase = "idle" | "come" | "down" | "bottom" | "up" | "top" | "reveal" | "out" | "leave" | "close";
type Work = "busy" | "ok" | "failed";

type Scanner = {
  /** Starts from the pixels, or from the whole picture when `again` is true. */
  begin: (picture: { image: HTMLImageElement; readable: boolean }, work: unknown, again: boolean) => void;
  leave: (then: () => void) => void;
  stop: () => void;
};

function createScanner(
  { pic, img, view, canvas, bar }: { pic: HTMLElement; img: HTMLImageElement; view: HTMLCanvasElement; canvas: HTMLCanvasElement; bar: HTMLElement },
  readLook: () => Look,
  options: () => Options,
  onEnd: (ok: boolean) => void,
): Scanner {
  const ctx = canvas.getContext("2d");
  const seen = view.getContext("2d"); // the part of the picture the bar has revealed
  const photo = document.createElement("canvas"); // the whole picture at the size it is shown
  const mask = document.createElement("canvas"); // where it may show, one pixel per dot
  const maskCtx = mask.getContext("2d");
  const small = document.createElement("canvas"); // a small copy of the picture, so a huge photo is only read once
  const still = prefersStill();

  let look = readLook();
  let W = 1;
  let H = 1;
  let gap = 15;
  let round = CORNER;
  let cell = 3;
  let cols = 0;
  let rows = 0;
  let frame: ImageData | null = null;
  let holes: ImageData | null = null; // the pixels of the mask
  let stale = true; // has the mask changed since it was drawn
  let source: HTMLImageElement = img;
  let tone = new Float32Array(0); // how much of each pixel the picture asks for, 0 to 1
  let open = new Float32Array(0); // per row: 0 is pixels, 1 is the real picture
  let heat = new Float32Array(0); // per row: 1 when the bar passes, then cooling down to 0
  let readable = false;
  let covered = false; // is the picture drawn by the scan, and not by its <img>

  let phase: Phase = "idle";
  let at = 0; // ms in this phase
  let clock = 0; // ms the pixels have been drifting
  let come = 0; // the pixels gathering
  let gone = 0; // the picture leaving
  let barIn = 0; // the bar, 0 to 1
  let place = 0; // where the bar is: 0 above the picture, 1 below it
  let rounds = 0; // how often it has gone down and up
  let work: Work = "ok";
  let promised = false;
  let job = 0;
  let after: (() => void) | null = null;

  let raf = 0;
  let timer = 0;
  let fades: Animation[] = [];
  let last = 0;
  let onScreen = false;

  /** Reads the picture into one tone per pixel: bright parts shine on dark, dark parts are inked on light. */
  const readTone = () => {
    tone = new Float32Array(cols * rows).fill(0.62);
    if (!readable || !small.width) return;
    const grid = document.createElement("canvas");
    grid.width = cols;
    grid.height = rows;
    const g = grid.getContext("2d", { willReadFrequently: true });
    if (!g) return;
    const scale = Math.max((cols * cell) / small.width, (rows * cell) / small.height);
    const sw = (cols * cell) / scale;
    const sh = (rows * cell) / scale;
    g.imageSmoothingQuality = "high";
    g.drawImage(small, (small.width - sw) / 2, (small.height - sh) / 2, sw, sh, 0, 0, cols, rows);
    let data: Uint8ClampedArray;
    try {
      data = g.getImageData(0, 0, cols, rows).data;
    } catch {
      return; // not ours to read: the even weave stays
    }
    const n = cols * rows;
    const light = new Float32Array(n);
    const tones: number[] = [];
    for (let i = 0; i < n; i++) {
      light[i] = (0.299 * data[i * 4] + 0.587 * data[i * 4 + 1] + 0.114 * data[i * 4 + 2]) / 255;
      if (data[i * 4 + 3] > 127) tones.push(light[i]);
    }
    tones.sort((a, b) => a - b);
    const lo = tones[Math.floor(tones.length * 0.03)] ?? 0;
    const hi = tones[Math.floor(tones.length * 0.97)] ?? 1;
    const flat = hi - lo < 0.06; // one flat color: nothing to tell apart
    // Lift the small details (eyes, letters, edges) over their surroundings, so the picture still reads in two tones.
    const near = around(light, cols, rows, Math.max(2, Math.round(cols / 14)));
    for (let i = 0; i < n; i++) {
      const l = flat ? 0.6 : clamp((light[i] + (light[i] - near[i]) * DETAIL - lo) / (hi - lo), 0, 1);
      tone[i] = (0.05 + 0.95 * (look.dark || flat ? l : 1 - l) ** 0.9) * (data[i * 4 + 3] / 255);
    }
  };

  /** The picture at the size it is shown, cropped like the <img>, so each frame only copies it. */
  const readPhoto = () => {
    const sharp = Math.min(3, window.devicePixelRatio || 1);
    photo.width = view.width = Math.max(1, Math.round(W * sharp));
    photo.height = view.height = Math.max(1, Math.round(H * sharp));
    stale = true;
    const g = photo.getContext("2d");
    const { naturalWidth: w, naturalHeight: h } = source;
    if (!g || !source.complete) return;
    g.imageSmoothingQuality = "high";
    if (!w || !h) return g.drawImage(source, 0, 0, photo.width, photo.height);
    const s = Math.max(photo.width / w, photo.height / h);
    g.drawImage(source, (photo.width - w * s) / 2, (photo.height - h * s) / 2, w * s, h * s);
  };

  /** Hands the picture over to the scan, or back to its <img>. */
  const cover = (on: boolean) => {
    if (on && !covered) readPhoto();
    covered = on;
    img.style.opacity = on ? "0" : "";
    if (!on) seen?.clearRect(0, 0, view.width, view.height);
  };

  const measure = () => {
    const wasW = W;
    const wasH = H;
    W = Math.max(1, pic.clientWidth);
    H = Math.max(1, pic.clientHeight);
    gap = (bar.offsetHeight || 12) * GAP;
    round = Math.min(CORNER, Math.min(W, H) * 0.07);
    img.style.borderRadius = view.style.borderRadius = `${round}px`;
    cell = Math.max(Math.round(num(options().pixel, 3, 2, 12)), Math.ceil(W / 240)); // never more than 240 across
    // One px extra: the real size can be a fraction bigger than the whole number the browser gives.
    const c = Math.ceil((W + 1) / cell);
    const r = Math.ceil((H + 1) / cell);
    if (c !== cols || r !== rows) {
      const was = open;
      cols = c;
      rows = r;
      open = new Float32Array(rows);
      heat = new Float32Array(rows);
      if (was.length) for (let i = 0; i < rows; i++) open[i] = was[Math.min(was.length - 1, Math.floor((i / rows) * was.length))];
      canvas.width = cols;
      canvas.height = rows;
      mask.width = cols;
      mask.height = rows;
      frame = ctx?.createImageData(cols, rows) ?? null;
      holes = maskCtx?.createImageData(cols, rows) ?? null;
      readTone();
    }
    canvas.style.width = `${cols * cell}px`;
    canvas.style.height = `${rows * cell}px`;
    if (covered && (wasW !== W || wasH !== H)) readPhoto();
    stale = true;
  };

  const barY = () => -gap + (H + gap * 2) * place;

  const draw = () => {
    if (!ctx || !frame || !holes) return;
    const { top, bottom, dark } = look;
    const data = frame.data;
    const t = clock / 1000;
    const y = barY();
    const light = dark ? 0.55 : 0.12;
    for (let r = 0; r < rows; r++) {
      const share = rows > 1 ? r / (rows - 1) : 0;
      const ink = mix(top, bottom, smooth(share * 1.1));
      const away = Math.abs((r + 0.5) * cell - y);
      const glow = Math.max(barIn * Math.exp(-away / BEAM), 0.8 * smooth(heat[r]));
      const lit = mix(ink, [255, 255, 255], glow * light);
      const my = (r + 0.5) * cell;
      const inY = Math.max(round - my, my - (H - round), 0); // how far into a rounded corner this row is
      const here = clamp(come * 1.7 - share * 0.7, 0, 1);
      for (let c = 0; c < cols; c++) {
        const i = r * cols + c;
        const k = WEAVE[(r & 7) * 8 + (c & 7)];
        // Two slow waves run through the weave, so it drifts instead of flickering.
        const wave =
          Math.sin((r * cell) / 38 - t * 1.5 + Math.sin((c * cell) / 74 + t * 0.6) * 1.3) * 0.5 + Math.sin((c * cell) / 57 + (r * cell) / 90 + t * 0.9) * 0.5;
        const want = tone[i] * (0.86 - share * 0.24 + wave * 0.14 + glow * 0.3);
        // Empty parts of the picture stay empty: no leftover grid of dots.
        const dot = smooth(want / 0.12) * smooth((want - k) / SOFT + 0.5) * smooth((here * (1 + SOFT) - k) / SOFT) * (1 - gone);
        const shows = smooth((open[r] * (1 + SOFT * 2) - k) / (SOFT * 2)); // the real picture coming through
        const mx = (c + 0.5) * cell;
        const cut = inY > 0 && Math.hypot(Math.max(round - mx, mx - (W - round), 0), inY) > round; // outside the round corner
        const covers = gone > 0 ? Math.max(1 - shows, smooth((gone * 1.32 - k) / 0.32)) : 1 - shows;
        const p = i * 4;
        data[p] = lit[0];
        data[p + 1] = lit[1];
        data[p + 2] = lit[2];
        data[p + 3] = cut ? 0 : 255 * dot * covers;
        holes.data[p + 3] = 255 * (1 - covers);
      }
    }
    ctx.putImageData(frame, 0, 0);
    if (stale && seen && maskCtx) {
      stale = false;
      maskCtx.putImageData(holes, 0, 0);
      seen.globalCompositeOperation = "copy";
      seen.drawImage(photo, 0, 0);
      seen.globalCompositeOperation = "destination-in";
      seen.imageSmoothingEnabled = false; // sharp squares
      seen.drawImage(mask, 0, 0, (cols * cell * view.width) / W, (rows * cell * view.height) / H);
    }
    bar.style.opacity = String(Math.min(1, barIn * 1.6));
    bar.style.transform = `translate3d(0,${y.toFixed(2)}px,0) scaleX(${(0.12 + 0.88 * barIn).toFixed(4)})`;
    const [cr, cg, cb] = mix(top, bottom, smooth(place * 1.1));
    bar.style.color = `rgb(${cr | 0} ${cg | 0} ${cb | 0})`;
  };

  const go = (next: Phase) => {
    phase = next;
    at = 0;
  };

  const rest = () => {
    phase = "idle";
    cancelAnimationFrame(raf);
    clearTimeout(timer);
    fades.forEach((f) => f.cancel());
    fades = [];
    raf = 0;
  };

  /** The end of a good scan: only the picture is left. */
  const finish = () => {
    rest();
    open.fill(1);
    cover(false);
    barIn = 0;
    bar.style.opacity = "0";
    ctx?.clearRect(0, 0, cols, rows);
    delete pic.dataset.long;
    onEnd(true);
  };

  /** From the top: scan again, or show the picture when the work is done and it has scanned enough. */
  const next = () => {
    if (work === "failed") go("close");
    else go(work === "busy" || rounds < Math.round(num(options().scans, 2, 0, 10)) ? "down" : "reveal");
  };

  const step = (dt: number) => {
    at += dt;
    clock += dt;
    const walkMs = num(options().duration, 2200, 800, 8000);
    const scanMs = walkMs * SCAN_SHARE;
    const wasY = barY();
    switch (phase) {
      case "come":
        // For another scan, the pixels come back over the picture first.
        come = Math.max(come, easeInOutSine(at / COME_MS));
        barIn = easeOut((at - BAR_WAIT_MS) / BAR_IN_MS);
        if (at >= BAR_WAIT_MS + BAR_IN_MS + HOLD_MS) next();
        break;
      case "down":
        place = walk(at / scanMs);
        if (at >= scanMs) go("bottom");
        break;
      case "bottom":
        if (work === "failed") go("close");
        else if (at >= TURN_MS) go("up");
        break;
      case "up":
        place = 1 - walk(at / scanMs);
        if (at < scanMs) break;
        rounds++;
        pic.dataset.long = "";
        go("top");
        break;
      case "top":
        if (at >= TURN_MS) next();
        break;
      case "reveal":
        place = walk(at / walkMs);
        // Once it has landed, wait for the last pixels to let go.
        if (at >= walkMs && open[rows - 1] >= 1) go("out");
        break;
      case "out":
        barIn = 1 - (at / OUT_MS) ** 2;
        if (at >= OUT_MS) return finish();
        break;
      case "close":
        // The work failed: the bar leaves and the picture stays as pixels.
        barIn = Math.max(0, Math.min(barIn, 1 - (at / OUT_MS) ** 2));
        if (at >= OUT_MS && open.every((v) => v <= 0)) {
          draw();
          rest();
          delete pic.dataset.long;
          onEnd(false);
          return;
        }
        break;
      case "leave":
        gone = clamp(at / LEAVE_MS, 0, 1);
        stale = true;
        barIn = Math.min(barIn, 1 - gone);
        if (gone >= 1) {
          draw();
          rest();
          after?.();
          return;
        }
        break;
      case "idle":
        return;
    }
    // The bar lights every row it passes. Only on its last way down do the rows let go of their pixels.
    if (phase !== "leave") {
      const y = barY();
      const reveals = phase === "reveal" || phase === "out";
      for (let r = 0; r < rows; r++) {
        const my = (r + 0.5) * cell;
        const passed = barIn > 0 && my > Math.min(y, wasY) && my <= Math.max(y, wasY);
        heat[r] = passed && !reveals ? 1 : Math.max(0, heat[r] - dt / TRAIL_MS);
        const was = open[r];
        open[r] = clamp(was + (reveals && y > my ? dt : -dt) / OPEN_MS, 0, 1);
        if (open[r] !== was) stale = true;
      }
    }
    draw();
  };

  const tick = (now: number) => {
    const dt = clamp(now - last, 0, 100);
    last = now;
    raf = requestAnimationFrame(tick);
    step(dt);
  };

  /** Runs only while there is something to draw, on screen, in a visible tab. */
  const wake = () => {
    cancelAnimationFrame(raf);
    raf = 0;
    if (still || phase === "idle") return;
    if (onScreen && !document.hidden) {
      last = performance.now();
      raf = requestAnimationFrame(tick);
    } else if (phase === "leave") {
      rest();
      after?.();
    } else if (promised && work === "ok") {
      finish(); // nobody is looking and the work is done, so don't make the page wait
    }
  };

  /** Reduced motion: the pixels stand still, then the picture fades in. */
  const holdStill = (since: number) => {
    clearTimeout(timer);
    if (work === "busy") return; // called again when it settles
    timer = window.setTimeout(
      () => {
        if (work === "failed") {
          rest();
          onEnd(false);
          return;
        }
        const fade = (el: HTMLElement, from: number) => el.animate({ opacity: [from, 1 - from] }, { duration: 300, fill: "forwards" });
        fades = [fade(img, 0), fade(canvas, 1)];
        timer = window.setTimeout(finish, 320);
      },
      Math.max(0, STILL_MS - (performance.now() - since)),
    );
  };

  const io = new IntersectionObserver((entries) => {
    onScreen = entries[entries.length - 1].isIntersecting;
    wake();
  });
  io.observe(pic);
  const refresh = () => {
    measure();
    if (covered) draw();
  };
  const ro = new ResizeObserver(refresh);
  ro.observe(pic);
  const onTheme = () => {
    const wasDark = look.dark;
    look = readLook();
    if (wasDark !== look.dark && cols) readTone();
    refresh();
  };
  const mo = new MutationObserver(onTheme);
  mo.observe(document.documentElement, { attributes: true, attributeFilter: ["class", "data-theme", "style"] });
  const scheme = window.matchMedia("(prefers-color-scheme: dark)");
  scheme.addEventListener("change", onTheme);
  document.addEventListener("visibilitychange", wake);

  return {
    begin(picture, result, again) {
      const mine = ++job;
      rest();
      readable = picture.readable;
      if (!small.width || !again) {
        const { naturalWidth: w = 0, naturalHeight: h = 0 } = picture.image;
        const s = Math.min(1, 640 / Math.max(w, h, 1));
        small.width = Math.max(1, Math.round((w || 300) * s));
        small.height = Math.max(1, Math.round((h || 300) * s));
        small.getContext("2d")?.drawImage(picture.image, 0, 0, small.width, small.height);
      }
      source = picture.image;
      look = readLook();
      measure();
      readTone();
      gone = 0;
      barIn = 0;
      const whole = again && !covered;
      cover(true);
      open.fill(whole && !still ? 1 : 0);
      stale = true;
      come = again || still ? 1 : 0;
      place = 0;
      rounds = 0;
      heat.fill(0);
      delete pic.dataset.long;
      const since = performance.now();
      promised = isThenable(result);
      work = promised ? "busy" : "ok";
      if (isThenable(result)) {
        const settle = (next: Work) => () => {
          if (mine !== job) return;
          work = next;
          if (still) holdStill(since);
          else if (!raf) wake();
        };
        result.then(settle("ok"), settle("failed"));
      }
      go("come");
      if (still) holdStill(since);
      draw();
      wake();
    },
    leave(then) {
      job++;
      after = then;
      if (still || !cols) {
        rest();
        then();
        return;
      }
      cover(true); // the scan takes the picture over, so it can leave pixel by pixel
      draw();
      go("leave");
      wake();
    },
    stop() {
      job++;
      after = null;
      rest();
      io.disconnect();
      ro.disconnect();
      mo.disconnect();
      scheme.removeEventListener("change", onTheme);
      document.removeEventListener("visibilitychange", wake);
    },
  };
}

function easeInOutSine(t: number) {
  return 0.5 - Math.cos(Math.PI * clamp(t, 0, 1)) / 2;
}

/* ---------- icons: Hugeicons "scan-image", "scan", "arrow-reload-horizontal", "delete-02", "cancel-01" (free set, MIT) ---------- */

const ICONS = {
  corners:
    "M8 21C7.07069 21 6.60603 21 6.21964 20.9231C4.63288 20.6075 3.39249 19.3671 3.07686 17.7804C3 17.394 3 16.9293 3 16M16 21C16.9293 21 17.394 21 17.7804 20.9231C19.3671 20.6075 20.6075 19.3671 20.9231 17.7804C21 17.394 21 16.9293 21 16M8 3C7.07069 3 6.60603 3 6.21964 3.07686C4.63288 3.39249 3.39249 4.63288 3.07686 6.21964C3 6.60603 3 7.07069 3 8M16 3C16.9293 3 17.394 3 17.7804 3.07686C19.3671 3.39249 20.6075 4.63288 20.9231 6.21964C21 6.60603 21 7.07069 21 8",
  image:
    "M13 7H11C9.11438 7 8.17157 7 7.58579 7.58579C7 8.17157 7 9.11438 7 11V13C7 14.8856 7 15.8284 7.58579 16.4142C8.17157 17 9.11438 17 11 17H13C14.8856 17 15.8284 17 16.4142 16.4142C17 15.8284 17 14.8856 17 13V11C17 9.11438 17 8.17157 16.4142 7.58579C15.8284 7 14.8856 7 13 7ZM7.00012 12.4426C10.738 9.74228 13.3362 13.3922 15.6294 16.5",
  line: "M6 12H18",
  replace:
    "M20.5 5.5H9.5C5.78672 5.5 3 8.18503 3 12M3.5 18.5H14.5C18.2133 18.5 21 15.815 21 12M18.5 3C18.5 3 21 4.84122 21 5.50002C21 6.15882 18.5 8 18.5 8M5.49998 16C5.49998 16 3.00001 17.8412 3 18.5C2.99999 19.1588 5.5 21 5.5 21",
  remove:
    "M18.8516 16.3743L19.5 6H4.5L5.14839 16.3743C5.315 19.0401 5.39831 20.373 6.26426 21.1865C7.13021 22 8.46571 22 11.1367 22H12.8633C15.5343 22 16.8698 22 17.7357 21.1865C18.6017 20.373 18.685 19.0401 18.8516 16.3743ZM16 6H21M16 6L15.3778 4.34082C15.0007 3.33524 14.8122 2.83245 14.4402 2.50292C14.3213 2.39765 14.1904 2.3069 14.0501 2.2326C13.6109 2 13.074 2 12 2C10.926 2 10.3891 2 9.9499 2.2326C9.8096 2.3069 9.67865 2.39765 9.55982 2.50292C9.18783 2.83245 8.99928 3.33524 8.62219 4.34082L8 6M16 6H8M3 6H8M9.5 11V17M14.5 11V17",
  cancel: "M18.9991 19L5 5.00098M19 5L5.00092 18.999",
};

function Icon({ d, size = 16, className }: { d: string; size?: number; className?: string }) {
  return (
    <svg
      className={className}
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d={d} />
    </svg>
  );
}

/* ---------- the field ---------- */

type Picture = {
  key: number;
  url: string;
  file: File | null;
  /** The loaded picture; missing for `defaultSrc`, which is only shown. */
  loaded: { image: HTMLImageElement; readable: boolean } | null;
  ratio: number | null;
  /** What onScan gave back. */
  result: unknown;
};

const useBeforePaint = typeof window === "undefined" ? useEffect : useLayoutEffect;

export function ScanUpload({
  onScan,
  onDone,
  onChange,
  src,
  defaultSrc = null,
  alt = "Uploaded image",
  colors,
  pixel = 3,
  scans = 2,
  duration = 2200,
  accept = "image/*",
  maxSize = 10 * 1024 * 1024,
  aspectRatio = "1 / 1",
  radius = "var(--radius-2xl, 1rem)",
  background,
  title = "Drop an image to scan",
  hint,
  labels,
  name,
  className,
  style,
}: ScanUploadProps) {
  const l = {
    drop: "Let go to scan it",
    again: "Scan again",
    replace: "Replace image",
    remove: "Remove image",
    cancel: "Cancel scan",
    scanning: "Scanning the image",
    scanned: "Image scanned",
    typeError: "That file isn't an image.",
    sizeError: `That image is over ${formatSize(maxSize)}.`,
    openError: "That image couldn't be opened.",
    scanError: "The scan didn't finish. Try again.",
    ...labels,
  };

  const id = useId();
  const fieldRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const emptyRef = useRef<HTMLButtonElement>(null);
  const lastToolRef = useRef<HTMLButtonElement>(null);
  const picRef = useRef<HTMLDivElement>(null);
  const imgRef = useRef<HTMLImageElement>(null);
  const viewRef = useRef<HTMLCanvasElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const barRef = useRef<HTMLDivElement>(null);
  const probeRef = useRef<HTMLSpanElement>(null);

  const [pic, setPic] = useState<Picture | null>(
    defaultSrc ? { key: 0, url: defaultSrc, file: null, loaded: null, ratio: null, result: undefined } : null,
  );
  const [state, setState] = useState<"scanning" | "done" | "error">("done");
  const [drag, setDrag] = useState(false);
  const [note, setNote] = useState<{ id: number; text: ReactNode } | null>(null);
  const [said, setSaid] = useState("");
  const [dark, setDark] = useState(false);

  const scanner = useRef<Scanner | null>(null);
  const run = useRef(0); // the newest request wins
  const ownUrl = useRef<string | null>(null); // the object URL we made, so we can free it
  const followFocus = useRef(false);
  const shown = useRef(pic);
  const live = useRef({ onScan, onDone, onChange, pixel, scans, duration, colors, l });
  useBeforePaint(() => {
    shown.current = pic;
    live.current = { onScan, onDone, onChange, pixel, scans, duration, colors, l };
  });

  const say = (text: ReactNode) => setNote({ id: Date.now(), text });

  // Light or dark, read from the text color around the field.
  useBeforePaint(() => {
    const read = () => probeRef.current && setDark(isLight(getComputedStyle(probeRef.current).color));
    read();
    const mo = new MutationObserver(read);
    mo.observe(document.documentElement, { attributes: true, attributeFilter: ["class", "data-theme", "style"] });
    const scheme = window.matchMedia("(prefers-color-scheme: dark)");
    scheme.addEventListener("change", read);
    return () => {
      mo.disconnect();
      scheme.removeEventListener("change", read);
    };
  }, []);

  const inks = colors ?? (dark ? INK.dark : INK.light);

  /** The colors as the page shows them, so var(--…) and any color format work. */
  const readLook = (): Look => {
    const probe = probeRef.current;
    const dot = document.createElement("canvas");
    dot.width = dot.height = 1;
    const c = dot.getContext("2d", { willReadFrequently: true });
    const read = (css: string): RGB => {
      if (!probe || !c) return [0, 0, 0];
      probe.style.color = css;
      c.fillStyle = "#000";
      c.fillStyle = getComputedStyle(probe).color;
      c.fillRect(0, 0, 1, 1);
      const d = c.getImageData(0, 0, 1, 1).data;
      probe.style.color = "";
      return [d[0], d[1], d[2]];
    };
    const isDark = probe ? isLight(getComputedStyle(probe).color) : false;
    const [a, b] = isDark ? INK.dark : INK.light;
    const own = live.current.colors;
    const pick = (css: string | undefined, fallback: string) => (css && CSS.supports("color", css) ? css : fallback);
    return {
      dark: isDark,
      top: read(pick(own?.[0], a)),
      bottom: read(pick(own?.[1], b)),
    };
  };
  const look = useRef(readLook);
  useBeforePaint(() => {
    look.current = readLook;
  });

  // Every picture gets its own scanner.
  const picKey = pic?.key;
  useBeforePaint(() => {
    const now = shown.current;
    if (!now || !picRef.current || !imgRef.current || !viewRef.current || !canvasRef.current || !barRef.current) return;
    const s = createScanner(
      { pic: picRef.current, img: imgRef.current, view: viewRef.current, canvas: canvasRef.current, bar: barRef.current },
      () => look.current(),
      () => live.current,
      (ok) => {
        setState(ok ? "done" : "error");
        if (ok) {
          setSaid(live.current.l.scanned);
          live.current.onDone?.(shown.current?.file ?? null);
        } else {
          say(live.current.l.scanError);
        }
      },
    );
    scanner.current = s;
    // defaultSrc: the picture can be loaded before React is, so ask it as well as wait for it.
    const { complete, naturalWidth } = imgRef.current;
    if (now.ratio === null && complete && naturalWidth) setPic({ ...now, ratio: ratioOf(imgRef.current) });
    if (now.loaded) s.begin(now.loaded, now.result, false);
    return () => {
      s.stop();
      scanner.current = null;
    };
  }, [picKey]);

  // Keyboard focus stays in the field when its buttons change.
  useEffect(() => {
    if (!followFocus.current) return;
    followFocus.current = false;
    (pic ? lastToolRef : emptyRef).current?.focus({ preventScroll: true });
  }, [pic, state]);

  useEffect(() => {
    if (!note) return;
    const t = setTimeout(() => setNote(null), NOTE_MS);
    return () => clearTimeout(t);
  }, [note]);

  useEffect(
    () => () => {
      run.current++;
      if (ownUrl.current) URL.revokeObjectURL(ownUrl.current);
      ownUrl.current = null;
    },
    [],
  );

  const keepFocus = () => {
    followFocus.current = !!fieldRef.current?.contains(document.activeElement);
  };

  /** The hidden input always holds the picture that is shown, so a normal form sends the right file. */
  const syncInput = (file: File | null) => {
    const input = inputRef.current;
    if (!input || (input.files?.[0] ?? null) === file) return;
    input.value = "";
    if (!file) return;
    try {
      const box = new DataTransfer();
      box.items.add(file);
      input.files = box.files;
    } catch {
      /* older browsers: onChange still gives the file */
    }
  };

  /** Calls onScan. A throw counts as a failed scan. */
  const startWork = (file: File | null, url: string) => {
    try {
      const result = live.current.onScan?.(file, url);
      // The scanner listens too; this only keeps the console quiet when it is canceled first.
      if (isThenable(result)) result.then(undefined, () => {});
      return result;
    } catch (error) {
      const failed = Promise.reject(error);
      failed.catch(() => {});
      return failed;
    }
  };

  const freeUrl = (next: string | null) => {
    if (ownUrl.current && ownUrl.current !== next) URL.revokeObjectURL(ownUrl.current);
    ownUrl.current = next;
  };

  const scan = async (url: string, file: File | null) => {
    const mine = ++run.current;
    setNote(null);
    let loaded: Picture["loaded"];
    try {
      loaded = await loadPicture(url);
    } catch {
      if (file) URL.revokeObjectURL(url);
      if (mine === run.current) {
        syncInput(shown.current?.file ?? null);
        say(live.current.l.openError);
      }
      return;
    }
    if (mine !== run.current) {
      if (file) URL.revokeObjectURL(url);
      return;
    }
    syncInput(file);
    if (file || shown.current?.file) live.current.onChange?.(file);
    const result = startWork(file, url);
    const show = () => {
      if (mine !== run.current) {
        if (file) URL.revokeObjectURL(url);
        return;
      }
      freeUrl(file ? url : null);
      setPic({ key: mine, url, file, loaded, ratio: ratioOf(loaded.image), result });
      setState("scanning");
      setSaid(live.current.l.scanning);
    };
    if (shown.current && scanner.current) scanner.current.leave(show);
    else show();
  };

  const scanAgain = async () => {
    const now = shown.current;
    if (!now) return;
    const mine = ++run.current;
    keepFocus();
    setNote(null);
    try {
      now.loaded ??= await loadPicture(now.url);
    } catch {
      return say(live.current.l.openError);
    }
    if (mine !== run.current || !scanner.current) return;
    setState("scanning");
    setSaid(live.current.l.scanning);
    scanner.current.begin(now.loaded, startWork(now.file, now.url), true);
  };

  const remove = () => {
    if (!shown.current) return;
    const mine = ++run.current;
    keepFocus();
    syncInput(null);
    setNote(null);
    setSaid("");
    live.current.onChange?.(null);
    const clear = () => {
      if (mine !== run.current) return;
      freeUrl(null);
      setPic(null);
      setState("done");
    };
    if (scanner.current) scanner.current.leave(clear);
    else clear();
  };

  // A picture handed in from outside.
  const actions = useRef({ scan, remove });
  useBeforePaint(() => {
    actions.current = { scan, remove };
  });
  const hadSrc = useRef(false);
  useEffect(() => {
    if (src) {
      hadSrc.current = true;
      void actions.current.scan(src, null);
    } else if (hadSrc.current) {
      hadSrc.current = false;
      actions.current.remove();
    }
  }, [src]);

  const take = (file: File | undefined) => {
    if (!file) return;
    if (!accepts(file, accept) || file.size > maxSize) {
      syncInput(shown.current?.file ?? null);
      return say(accepts(file, accept) ? l.sizeError : l.typeError);
    }
    keepFocus();
    void scan(URL.createObjectURL(file), file);
  };

  const pick = () => inputRef.current?.click();
  const hasFiles = (e: DragEvent) => e.dataTransfer.types.includes("Files");
  const dragProps = {
    onDragEnter: (e: DragEvent) => {
      if (!hasFiles(e)) return;
      e.preventDefault();
      setDrag(true);
    },
    onDragOver: (e: DragEvent) => {
      if (!hasFiles(e)) return;
      e.preventDefault();
      e.dataTransfer.dropEffect = "copy";
    },
    onDragLeave: (e: DragEvent) => {
      if (!e.currentTarget.contains(e.relatedTarget as Node | null)) setDrag(false);
    },
    onDrop: (e: DragEvent) => {
      if (!hasFiles(e)) return;
      e.preventDefault();
      setDrag(false);
      take(e.dataTransfer.files[0]);
    },
  };

  const busy = state === "scanning";
  const lastLabel = busy ? l.cancel : l.remove;

  return (
    <div className={`isc${className ? ` ${className}` : ""}`} style={{ containerType: "inline-size", containerName: "isc", ...style }}>
      <style>{CSS_TEXT}</style>
      <span ref={probeRef} className="isc-probe" aria-hidden="true" />
      <input
        ref={inputRef}
        type="file"
        name={name}
        accept={accept}
        tabIndex={-1}
        aria-hidden="true"
        className="isc-hidden"
        onChange={(e) => take(e.target.files?.[0])}
      />
      <div
        ref={fieldRef}
        className="isc-field"
        data-filled={!!pic}
        data-drag={drag}
        style={
          {
            aspectRatio,
            "--isc-radius": radius,
            "--isc-field": background ?? "none",
            "--isc-accent": inks[0],
          } as CSSProperties
        }
        {...dragProps}
      >
        <button ref={emptyRef} type="button" className="isc-empty" onClick={pick} aria-describedby={`${id}-hint`}>
          <Icon d={ICONS.corners + ICONS.image} size={28} className="isc-icon" />
          <span className="isc-title">{drag ? l.drop : title}</span>
          <span id={`${id}-hint`} className="isc-hint">
            {hint ?? `or click to choose. Up to ${formatSize(maxSize)}.`}
          </span>
        </button>
        {pic && (
          <div className="isc-well">
            <div ref={picRef} key={pic.key} className="isc-pic" data-state={state} style={{ "--isc-ratio": pic.ratio ?? 1 } as CSSProperties}>
              <div className="isc-clip">
                {/* eslint-disable-next-line @next/next/no-img-element -- a picked file is a blob: URL */}
                <img
                  className="isc-img"
                  src={pic.url}
                  alt={alt}
                  draggable={false}
                  data-wait={pic.ratio === null}
                  ref={imgRef}
                  onLoad={(e) => {
                    if (pic.ratio === null) setPic({ ...pic, ratio: ratioOf(e.currentTarget) });
                  }}
                />
                <canvas ref={viewRef} className="isc-view" aria-hidden="true" />
                <canvas ref={canvasRef} className="isc-canvas" aria-hidden="true" />
              </div>
              <div ref={barRef} className="isc-bar" aria-hidden="true" />
              <div className="isc-tools">
                {!busy && (
                  <>
                    <button type="button" className="isc-tool" aria-label={l.again} title={l.again} onClick={scanAgain}>
                      <Icon d={ICONS.corners + ICONS.line} />
                    </button>
                    <button type="button" className="isc-tool" aria-label={l.replace} title={l.replace} onClick={pick}>
                      <Icon d={ICONS.replace} />
                    </button>
                  </>
                )}
                <button key="last" ref={lastToolRef} type="button" className="isc-tool" aria-label={lastLabel} title={lastLabel} onClick={remove}>
                  <Icon d={busy ? ICONS.cancel : ICONS.remove} />
                </button>
              </div>
            </div>
          </div>
        )}
        <span aria-live="polite">
          {note && (
            <span key={note.id} className="isc-note">
              {note.text}
            </span>
          )}
        </span>
      </div>
      <span className="isc-hidden" role="status">
        {said}
      </span>
    </div>
  );
}

export default ScanUpload;
