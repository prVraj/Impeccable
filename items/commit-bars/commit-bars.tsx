"use client";

/**
 * Commit Bars, from Impeccable.
 *
 * A year of commits, one block per day, in three views of the same blocks:
 *   - "3d":  every day is a bar you can turn round with a drag.
 *   - "2d":  the flat calendar, seen from straight above.
 *   - "bar": the seven days of a week stack up into one bar.
 * Switching never swaps a picture: the camera tips over and the blocks move to their new place.
 *
 * Click a bar and it opens a card with that day: how many commits, the date, a chart of its
 * 24 hours with the peak time, and any rows you add yourself. In "bar" it opens the week.
 *
 * It is drawn on one canvas and only while something moves. No packages. Colors come from your
 * theme (--foreground / --background, else --fg / --bg), so it follows light and dark mode.
 */

import { useCallback, useEffect, useId, useMemo, useRef, useState, type CSSProperties, type KeyboardEvent, type PointerEvent } from "react";

export type CommitDay = {
  /** The day, as "2026-12-29". Days you leave out count as 0. */
  date: string;
  count: number;
  /** Commits per hour, 24 numbers from midnight. The card shows them and names the peak time. */
  hours?: number[];
  /** Your own rows on this day's card, like { label: "Worked on", value: "Checkout" }. */
  details?: { label: string; value: string }[];
};

export type CommitBarsView = "3d" | "2d" | "bar";
export type CommitBarsFact = "peak" | "streak" | "usual";

export type CommitBarsLabels = {
  commit: string;
  commits: string;
  views: Record<CommitBarsView, string>;
  activeDay: string;
  activeDays: string;
  less: string;
  more: string;
  peak: string;
  streak: string;
  usual: string;
  busiest: string;
  activeWeek: string;
  day: string;
  days: string;
  none: string;
};

export type CommitBarsProps = {
  days: CommitDay[];
  /** The view, when your code decides. Leave it out and the switch does. */
  view?: CommitBarsView;
  defaultView?: CommitBarsView;
  onViewChange?: (view: CommitBarsView) => void;
  /** Which views the switch offers. With one there is no switch. */
  views?: CommitBarsView[];
  /** A day (or, in "bar", the first day of a week) was opened, or null when the card closed. */
  onSelect?: (day: CommitDay | null) => void;
  /** Rows on the card, in this order. */
  facts?: CommitBarsFact[];
  /** Link after the dates, like { label: "GitHub", href: "https://github.com/you" }. */
  profile?: { label: string; href: string };
  /** Color of a full bar; quieter days fade toward the page. Any CSS color, including var(--…). */
  color?: string;
  /** Color of the open bar and the peak hour. */
  accent?: string;
  /** How tall the bars stand in 3D, 0.4 to 1.6. */
  height?: number;
  /** Where the 3D view starts, in degrees: how far it is turned, and how far you look down on it. */
  turn?: number;
  tilt?: number;
  /** First day of the week: 0 Sunday, 1 Monday. */
  weekStart?: 0 | 1;
  /** The bars grow the first time they are seen. */
  intro?: boolean;
  /** The big total, the dates and the switch above the chart. */
  header?: boolean;
  /** The day, the arrows and the legend below it. */
  footer?: boolean;
  locale?: string;
  hour12?: boolean;
  labels?: Partial<CommitBarsLabels>;
  className?: string;
  style?: CSSProperties;
};

/* ---------- the design: keep as written ---------- */

const CELL = 0.42; // half a block, in a 1 x 1 place
const CORNER = 0.15; // its rounded edges
const TALL = 6.4; // the busiest day in 3D, in blocks
const LENS = 0.0088; // how strongly the far end shrinks in 3D
const TIP_MS = 950; // one week moving to the next view
const TIP_SPREAD = 380; // from the first week to the last
const GROW_MS = 900; // one week growing the first time
const GROW_SPREAD = 900;
const PRESS_MS = 460; // the bar giving way under a click
const LEAVE_MS = 150; // the card closing
const TURN_PER_PX = 0.0062;
const SHADES = [0.075, 0.26, 0.45, 0.66, 0.84]; // no commits, then four levels, toward `color`
const DIM = 0.52; // how far the other bars step back while one is open
const NARROW = 460; // under this width fewer weeks show and you slide through the year
const NARROW_CELL = 16;
const RAD = Math.PI / 180;
const DAY = 86400000;

const LABELS: CommitBarsLabels = {
  commit: "commit",
  commits: "commits",
  views: { "3d": "3D", "2d": "2D", bar: "Bar" },
  activeDay: "active day",
  activeDays: "active days",
  less: "Less",
  more: "More",
  peak: "Peak time",
  streak: "Streak",
  usual: "Compared to usual",
  busiest: "Busiest day",
  activeWeek: "Active days",
  day: "day",
  days: "days",
  none: "No commits yet",
};

const CSS = `
.icb { --icb-fg: var(--foreground, var(--fg, #0a0a0a)); --icb-bg: var(--background, var(--bg, #ffffff)); --icb-bar: var(--icb-fg); --icb-accent: #481de8;
  --icb-soft: color-mix(in oklab, var(--icb-fg) 64%, var(--icb-bg)); --icb-line: color-mix(in oklab, var(--icb-fg) 11%, transparent); --icb-track: color-mix(in oklab, var(--icb-fg) 6%, transparent);
  --icb-raised: color-mix(in oklab, var(--icb-bg) 100%, white); --icb-out: cubic-bezier(.23,1,.32,1);
  position: relative; container-type: inline-size; width: 100%; color: var(--icb-fg); font-size: 14px; line-height: 20px; text-align: start; -webkit-tap-highlight-color: transparent; }
.icb[data-dark] { --icb-accent: #8f75ff; --icb-raised: color-mix(in oklab, var(--icb-fg) 9%, var(--icb-bg)); }
:where(.icb) *, :where(.icb) *::before, :where(.icb) *::after { box-sizing: border-box; }
:where(.icb) :is(p, dl, dd, dt) { margin: 0; padding: 0; font: inherit; }
:where(.icb) button { appearance: none; margin: 0; padding: 0; border: 0; background: none; color: inherit; font: inherit; letter-spacing: inherit; cursor: pointer; }
:where(.icb) svg { display: block; fill: none; stroke: currentColor; stroke-width: 1.5; stroke-linecap: round; stroke-linejoin: round; }
.icb :is(a, button, .icb-stage, input):focus-visible { outline: 2px solid var(--icb-accent); outline-offset: 2px; }
.icb-say { position: absolute; width: 1px; height: 1px; overflow: hidden; clip-path: inset(50%); white-space: nowrap; }
.icb-probe { transition: none !important; position: absolute; visibility: hidden; pointer-events: none; }

.icb-head { display: flex; flex-wrap: wrap; align-items: flex-end; justify-content: space-between; gap: 16px; }
.icb-total { font-size: clamp(28px, 5.4cqi, 44px); line-height: 1.1; font-weight: 600; letter-spacing: -.03em; font-variant-numeric: tabular-nums; }
.icb-sub { margin-top: 6px; color: var(--icb-soft); text-wrap: pretty; }
.icb-sub i { font-style: normal; white-space: pre; } .icb-sub span { white-space: nowrap; }
.icb-sub a { color: var(--icb-fg); font-weight: 500; text-decoration: none; white-space: nowrap; border-radius: 4px; }
.icb-sub a svg { display: inline-block; width: 12px; height: 12px; margin-inline-start: 3px; vertical-align: -1px; transition: transform .25s var(--icb-out); }
.icb-switch { position: relative; display: grid; grid-auto-flow: column; grid-auto-columns: 1fr; padding: 3px; border-radius: 11px; background: var(--icb-track); }
.icb-switch button { position: relative; min-width: 54px; height: 30px; padding: 0 12px; border-radius: 8px; color: var(--icb-soft); font-size: 13px; font-weight: 500; transition: color .2s; }
.icb-switch button[aria-pressed="true"] { color: var(--icb-fg); }
.icb-mark { position: absolute; top: 3px; bottom: 3px; left: 3px; width: calc((100% - 6px) / var(--n)); border-radius: 8px; background: var(--icb-raised); box-shadow: 0 0 0 1px var(--icb-line), 0 1px 2px rgb(0 0 0 / .06), 0 3px 8px -2px rgb(0 0 0 / .12); transform: translateX(calc(var(--i) * 100%)); transition: transform .42s var(--icb-out); }

.icb-stage { position: relative; display: block; width: 100%; margin-top: 12px; border-radius: 14px; touch-action: pan-y; user-select: none; -webkit-user-select: none; cursor: pointer; }
.icb-stage[data-view="3d"] { cursor: grab; }
.icb-stage[data-drag] { cursor: grabbing; }
.icb-stage canvas { position: absolute; inset: 0; width: 100%; height: 100%; }

.icb-range { appearance: none; -webkit-appearance: none; display: block; width: 100%; height: 28px; margin: 0; background: none; cursor: grab; border-radius: 8px; }
.icb-range::-webkit-slider-runnable-track { height: 6px; border-radius: 9px; background: var(--icb-track); }
.icb-range::-moz-range-track { height: 6px; border-radius: 9px; background: var(--icb-track); }
.icb-range::-webkit-slider-thumb { -webkit-appearance: none; width: var(--w); height: 6px; border-radius: 9px; background: color-mix(in oklab, var(--icb-fg) 38%, var(--icb-bg)); }
.icb-range::-moz-range-thumb { width: var(--w); height: 6px; border: 0; border-radius: 9px; background: color-mix(in oklab, var(--icb-fg) 38%, var(--icb-bg)); }

.icb-foot { display: grid; grid-template-columns: 1fr auto 1fr; align-items: center; gap: 12px; margin-top: 8px; font-size: 13px; }
.icb-walk { display: flex; align-items: center; gap: 4px; }
.icb-now { display: flex; justify-content: center; min-width: 250px; font-weight: 500; font-variant-numeric: tabular-nums; white-space: pre; }
.icb-tool { display: grid; place-items: center; width: 32px; height: 32px; border-radius: 9px; color: var(--icb-soft); transition: background-color .2s, color .2s, transform .2s var(--icb-out), opacity .3s, visibility .3s; }
.icb-tool svg { width: 16px; height: 16px; }
.icb-tool:active { transform: scale(.94); }
.icb-tool:disabled { opacity: .35; cursor: default; }
.icb-tool[data-off] { opacity: 0; visibility: hidden; transition-duration: .12s; }
.icb-tools { display: flex; justify-content: flex-end; gap: 2px; min-height: 32px; }
.icb-key { display: flex; align-items: center; gap: 4px; color: var(--icb-soft); font-size: 12px; }
.icb-key i { width: 11px; height: 11px; border-radius: 3px; background: color-mix(in srgb, var(--icb-bar) var(--t), var(--icb-bg)); }
.icb-key span:first-child { margin-inline-end: 3px; } .icb-key span:last-child { margin-inline-start: 3px; }

.icb-roll { display: inline-flex; white-space: pre; }
.icb-roll > span { display: inline-block; animation: icb-roll .34s var(--icb-out) backwards; }
@keyframes icb-roll { from { opacity: .3; transform: translateY(.55em); filter: blur(2px); } }

.icb-spot { position: absolute; z-index: 5; top: 0; left: 0; width: 256px; max-width: calc(100% - 8px); pointer-events: none; will-change: transform; }
.icb-card { position: relative; padding: 14px 16px 12px; border-radius: 16px; background: var(--icb-raised); box-shadow: 0 0 0 1px var(--icb-line), 0 2px 4px rgb(0 0 0 / .05), 0 18px 40px -14px rgb(0 0 0 / .28); font-size: 13px; line-height: 18px; pointer-events: auto; transform-origin: var(--ox, 50%) var(--oy, 100%); animation: icb-open .52s var(--icb-out) backwards; }
.icb-card[data-leaving] { pointer-events: none; animation: icb-close ${LEAVE_MS}ms cubic-bezier(.4,0,1,1) both; }
@keyframes icb-open { from { opacity: 0; transform: scale(.86); filter: blur(5px); } }
@keyframes icb-close { to { opacity: 0; transform: scale(.95); } }
.icb-date { padding-inline-end: 28px; color: var(--icb-soft); font-variant-numeric: tabular-nums; }
.icb-count { display: flex; align-items: baseline; gap: 6px; margin-top: 2px; font-size: 26px; line-height: 32px; font-weight: 600; letter-spacing: -.02em; font-variant-numeric: tabular-nums; }
.icb-count small { font-size: 14px; font-weight: 500; letter-spacing: 0; color: var(--icb-soft); }
.icb-x { position: absolute; top: 8px; right: 8px; display: grid; place-items: center; width: 28px; height: 28px; border-radius: 9px; color: var(--icb-soft); transition: background-color .2s, color .2s; }
.icb-x svg { width: 14px; height: 14px; }
.icb-hours { display: flex; align-items: flex-end; gap: 2px; height: 46px; margin-top: 12px; }
.icb-hours > i { flex: 1; min-width: 0; height: max(3px, calc(var(--v) * 100%)); border-radius: 2.5px; background: color-mix(in oklab, var(--icb-fg) calc(12% + var(--v) * 26%), transparent); transform-origin: bottom; transition: height .5s var(--icb-out), background-color .3s; animation: icb-hour .6s var(--icb-out) calc(90ms + var(--k) * 11ms) backwards; }
.icb-hours[data-week] { gap: 5px; } .icb-hours[data-week] > i { border-radius: 4px; }
.icb-hours > i[data-peak] { background: var(--icb-accent); }
@keyframes icb-hour { from { transform: scaleY(0); } }
.icb-axis { display: flex; margin-top: 5px; color: var(--icb-soft); font-size: 11px; line-height: 14px; }
.icb-axis span { flex: 1; min-width: 0; white-space: nowrap; } .icb-axis[data-week] { gap: 5px; text-align: center; }
.icb-facts { margin-top: 12px; padding-top: 8px; border-top: 1px solid var(--icb-line); }
.icb-facts > div { display: flex; justify-content: space-between; gap: 16px; padding: 3px 0; }
.icb-facts dt { max-width: 62%; overflow-wrap: anywhere; color: var(--icb-soft); } .icb-facts dd { min-width: 0; font-weight: 500; text-align: end; overflow-wrap: anywhere; font-variant-numeric: tabular-nums; }
.icb-facts dd[data-peak] { color: color-mix(in oklab, var(--icb-accent) 88%, var(--icb-fg)); }
.icb-none { padding: 40px 0; color: var(--icb-soft); text-align: center; }

@media (hover: hover) {
  .icb-tool:not(:disabled):hover, .icb-x:hover { background: var(--icb-track); color: var(--icb-fg); }
  .icb-switch button:hover { color: var(--icb-fg); }
  .icb-sub a:hover svg { transform: translate(1.5px, -1.5px); }
}
@container (max-width: 600px) {
  .icb-switch { width: 100%; } .icb-switch button { height: 34px; }
  .icb-foot { grid-template-columns: 1fr auto; }
  .icb-walk { order: -1; grid-column: 1 / -1; justify-content: space-between; } .icb-now { min-width: 0; }
  .icb-walk .icb-tool, .icb-tools .icb-tool { width: 40px; height: 40px; }
}
@container (max-width: ${NARROW}px) {
  .icb-sub i { display: none; } .icb-sub i + span { display: block; } .icb-sub i + span + a, .icb-sub i + a { display: inline-block; }
  .icb-spot { width: 244px; }
}
@media (prefers-reduced-motion: reduce) {
  .icb *, .icb *::before { animation-duration: 1ms !important; animation-delay: 0s !important; transition-duration: 1ms !important; }
}
`;

/* ---------- the numbers ---------- */

const iso = (ms: number) => new Date(ms).toISOString().slice(0, 10);
const clean = (n: unknown) => (typeof n === "number" && n > 0 && Number.isFinite(n) ? n : 0);

type Cell = { day: CommitDay; ms: number; streak: number };
type Week = { total: number; hours: number[] | null; first: number; last: number; active: number; busiest: number };
type Model = {
  cells: (Cell | null)[]; // week * 7 + row
  weeks: Week[];
  months: { col: number; ms: number }[];
  total: number;
  active: number;
  first: number; // cell index of the first and the last day
  last: number;
  max: number;
  maxWeek: number;
  step: number; // commits per level
  weekStep: number;
  usual: number;
  usualWeek: number;
};

/** The value nine out of ten days stay under, so one wild day doesn't turn all others pale. */
const high = (list: number[]) => {
  const s = list.filter((n) => n > 0).sort((a, b) => a - b);
  return s.length ? s[Math.min(s.length - 1, Math.floor(s.length * 0.92))] : 1;
};

function read(days: CommitDay[], weekStart: 0 | 1): Model | null {
  const by = new Map<number, CommitDay>();
  for (const d of days) {
    const ms = Date.parse(`${String(d.date).slice(0, 10)}T00:00:00Z`);
    if (Number.isNaN(ms)) continue;
    const old = by.get(ms);
    const hours = Array.isArray(d.hours) && d.hours.length === 24 ? d.hours.map(clean) : undefined;
    by.set(ms, old ? { ...old, count: old.count + clean(d.count) } : { ...d, date: iso(ms), count: clean(d.count), hours });
  }
  if (!by.size) return null;
  let from = Infinity;
  let to = -Infinity;
  for (const ms of by.keys()) {
    from = Math.min(from, ms);
    to = Math.max(to, ms);
  }
  const lead = (new Date(from).getUTCDay() - weekStart + 7) % 7;
  const origin = from - lead * DAY;
  const cols = Math.floor((to - origin) / DAY / 7) + 1;
  const cells: (Cell | null)[] = new Array(cols * 7).fill(null);
  const months: Model["months"] = [];
  let total = 0;
  let active = 0;
  let streak = 0;
  let max = 1;
  for (let ms = from, i = lead; ms <= to; ms += DAY, i++) {
    const day = by.get(ms) ?? { date: iso(ms), count: 0 };
    streak = day.count ? streak + 1 : 0;
    cells[i] = { day, ms, streak };
    total += day.count;
    if (day.count) active++;
    max = Math.max(max, day.count);
    const col = Math.floor(i / 7);
    const date = new Date(ms).getUTCDate();
    if (i === lead || date === 1) {
      const prev = months[months.length - 1];
      // The first, cut-off month gives way when the next name would touch it.
      if (prev && col - prev.col < 3) months.pop();
      months.push({ col, ms });
    }
  }
  const weeks: Week[] = [];
  for (let c = 0; c < cols; c++) {
    const w: Week = { total: 0, hours: null, first: -1, last: -1, active: 0, busiest: -1 };
    for (let r = 0; r < 7; r++) {
      const cell = cells[c * 7 + r];
      if (!cell) continue;
      const i = c * 7 + r;
      if (w.first < 0) w.first = i;
      w.last = i;
      w.total += cell.day.count;
      if (cell.day.count) w.active++;
      if (cell.day.count && (w.busiest < 0 || cell.day.count > cells[w.busiest]!.day.count)) w.busiest = i;
      const hours = cell.day.hours;
      if (hours) w.hours = (w.hours ?? new Array(24).fill(0)).map((n, h) => n + hours[h]);
    }
    weeks.push(w);
  }
  const busy = weeks.filter((w) => w.total);
  return {
    cells,
    weeks,
    months,
    total,
    active,
    first: lead,
    last: lead + (to - from) / DAY,
    max,
    maxWeek: Math.max(1, ...weeks.map((w) => w.total)),
    step: high(cells.map((c) => c?.day.count ?? 0)) / 4,
    weekStep: high(weeks.map((w) => w.total)) / 4,
    usual: active ? total / active : 0,
    usualWeek: busy.length ? total / busy.length : 0,
  };
}

const levelOf = (n: number, step: number) => (n ? Math.min(4, Math.max(1, Math.ceil(n / step))) : 0);
const peakOf = (hours?: number[] | null) => {
  if (!hours) return -1;
  const top = Math.max(...hours);
  if (!(top > 0)) return -1;
  // When hours tie, the one in the busier part of the day wins.
  const around = (h: number) => (hours[h - 1] ?? 0) + (hours[h + 1] ?? 0);
  return hours.reduce((best, n, h) => (n === top && (best < 0 || around(h) > around(best)) ? h : best), -1);
};

/* ---------- drawing ---------- */

type Rgb = [number, number, number];
const clamp = (n: number, a: number, b: number) => (n < a ? a : n > b ? b : n);
const mixN = (a: number, b: number, t: number) => a + (b - a) * t;
const mix = (a: Rgb, b: Rgb, t: number): Rgb => [mixN(a[0], b[0], t), mixN(a[1], b[1], t), mixN(a[2], b[2], t)];
const ink = (c: Rgb) => `rgb(${c[0] | 0},${c[1] | 0},${c[2] | 0})`;
const WHITE: Rgb = [255, 255, 255];
const BLACK: Rgb = [0, 0, 0];
const inOut = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2);
const out = (t: number) => 1 - (1 - t) ** 4;
const step = (a: number, b: number, n: number) => {
  const t = clamp((n - a) / (b - a), 0, 1);
  return t * t * (3 - 2 * t);
};

// The outline of a block from above: 12 points, and which way each of its 12 sides faces.
const RIM: [number, number][] = [];
const FACE: [number, number][] = [];
for (let q = 0; q < 4; q++) {
  const sx = q === 0 || q === 3 ? 1 : -1;
  const sz = q < 2 ? 1 : -1;
  for (let s = 0; s < 3; s++) {
    const a = (q * 90 + s * 45) * RAD;
    RIM.push([sx * (CELL - CORNER) + CORNER * Math.cos(a), sz * (CELL - CORNER) + CORNER * Math.sin(a)]);
    const n = (q * 90 + (s < 2 ? 22.5 + s * 45 : 90)) * RAD;
    FACE.push([Math.cos(n), Math.sin(n)]);
  }
}

/** Is the point inside this outline (x0, y0, x1, y1, …)? */
function inside(p: number[], x: number, y: number) {
  let hit = false;
  for (let i = 0, j = p.length - 2; i < p.length; j = i, i += 2) {
    if (p[i + 1] > y !== p[j + 1] > y && x < ((p[j] - p[i]) * (y - p[i + 1])) / (p[j + 1] - p[i + 1]) + p[i]) hit = !hit;
  }
  return hit;
}

type Engine = {
  wake: () => void;
  hit: (x: number, y: number, finger: boolean) => number;
  drag: (dx: number, dy: number) => void;
  fling: (vx: number) => void;
  turnBy: (deg: number, tilt?: number) => void;
  home: () => void;
  slide: (to: number, now?: boolean) => void;
  press: (cell: number) => void;
  theme: () => void;
};

type Live = {
  model: Model;
  view: CommitBarsView;
  height: number;
  turn: number;
  tilt: number;
  intro: boolean;
  month: (ms: number) => string;
  weekday: (row: number) => string;
  hover: number; // cell under the pointer, -1 for none
  cursor: number; // the day the footer names
  open: boolean;
};

/* ---------- the component ---------- */

export function CommitBars({
  days,
  view: viewProp,
  defaultView = "3d",
  onViewChange,
  views = ["3d", "2d", "bar"],
  onSelect,
  facts = ["peak", "streak", "usual"],
  profile,
  color,
  accent,
  height = 1,
  turn = -8,
  tilt = 34,
  weekStart = 0,
  intro = true,
  header = true,
  footer = true,
  locale = "en-US",
  hour12,
  labels,
  className,
  style,
}: CommitBarsProps) {
  const text = { ...LABELS, ...labels, views: { ...LABELS.views, ...labels?.views } };
  const model = useMemo(() => read(days, weekStart), [days, weekStart]);
  const [ownView, setOwnView] = useState(defaultView);
  const view = viewProp ?? ownView;
  const week = view === "bar";
  const rangeId = useId();

  const [hover, setHover] = useState(-1);
  const [cursor, setCursor] = useState(-1);
  const [open, setOpen] = useState(false);
  const [leaving, setLeaving] = useState(false);
  const [turned, setTurned] = useState(false);
  const [dragging, setDragging] = useState(false);
  const [span, setSpan] = useState({ shown: 53, start: 0 }); // weeks in the window, and its first one

  const root = useRef<HTMLDivElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const spot = useRef<HTMLDivElement>(null);
  const engine = useRef<Engine | null>(null);

  const fmt = useMemo(() => {
    const f = (o: Intl.DateTimeFormatOptions) => {
      const d = new Intl.DateTimeFormat(locale, { timeZone: "UTC", ...o });
      return (ms: number) => d.format(ms);
    };
    const hour = f({ hour: "numeric", hour12 });
    return {
      day: f({ weekday: "short", month: "short", day: "numeric", year: "numeric" }),
      long: f({ weekday: "long", month: "long", day: "numeric", year: "numeric" }),
      short: f({ month: "short", day: "numeric" }),
      date: f({ month: "short", day: "numeric", year: "numeric" }),
      month: f({ month: "short" }),
      weekday: f({ weekday: "short" }),
      letter: f({ weekday: "narrow" }),
      hour: (h: number) => hour(h * 3600000),
      number: new Intl.NumberFormat(locale),
    };
  }, [locale, hour12]);
  const many = (n: number) => (n === 1 ? text.commit : text.commits);

  // A new list can be shorter than the day that was open.
  const at = model?.cells[cursor] ? cursor : -1;
  const isOpen = open && at >= 0;

  const live = useRef<Live>(null as unknown as Live);
  if (model) {
    const next: Live = {
      model, view, turn, tilt, intro,
      height: clamp(Number.isFinite(height) ? height : 1, 0.4, 1.6),
      month: fmt.month,
      // 4 January 1970 was a Sunday.
      weekday: (row) => fmt.weekday((3 + weekStart + row) * DAY),
      hover, cursor: at, open: isOpen && !leaving,
    };
    // Read by the drawing loop only, never while rendering.
    live.current = next; // eslint-disable-line react-hooks/refs
  }
  useEffect(() => engine.current?.wake());

  const hasDays = !!model;
  useEffect(() => {
    const box = root.current;
    const area = stage.current;
    const cv = canvas.current;
    const ctx = cv?.getContext("2d");
    if (!hasDays || !box || !area || !cv || !ctx) return;

    const calm = window.matchMedia("(prefers-reduced-motion: reduce)");
    const dot = document.createElement("canvas");
    dot.width = dot.height = 1;
    const dotCtx = dot.getContext("2d", { willReadFrequently: true })!;
    const probes = box.querySelectorAll<HTMLElement>(".icb-probe");
    const rgb = (el: HTMLElement): Rgb => {
      dotCtx.clearRect(0, 0, 1, 1);
      dotCtx.fillStyle = getComputedStyle(el).color;
      dotCtx.fillRect(0, 0, 1, 1);
      const d = dotCtx.getImageData(0, 0, 1, 1).data;
      return [d[0], d[1], d[2]];
    };
    let tone = { fg: BLACK, bg: WHITE, accent: BLACK, soft: BLACK, over: BLACK, levels: [] as Rgb[], dark: false };
    let font = "12px sans-serif";
    const theme = () => {
      const fg = rgb(box);
      const bg = rgb(probes[0]);
      const dark = fg[0] + fg[1] + fg[2] > bg[0] + bg[1] + bg[2];
      box.toggleAttribute("data-dark", dark); // before the accent is read: it has a lighter one for dark pages
      const bar = rgb(probes[1]);
      tone = { fg, bg, dark, accent: rgb(probes[2]), soft: rgb(probes[3]), over: mix(bar, dark ? WHITE : fg, 0.4), levels: SHADES.map((t) => mix(bg, bar, t)) };
      font = `500 12px ${getComputedStyle(box).fontFamily}`;
      wake();
    };

    let W = 0;
    let H = 0;
    let shown = 0; // weeks in the window
    let from = 0; // its first week, as drawn (glides)
    let fromTo = 0;
    let raf = 0;
    let then = 0;
    let onScreen = false;
    let born = -1; // when the bars started growing
    let known: Model | null = null;
    let lastView = live.current.view;
    let tipped = -1e9; // when the view last changed
    let grown = 0;
    const cam = { turn: live.current.turn * RAD, tilt: live.current.tilt * RAD, turnTo: 0, tiltTo: 0 };
    cam.turnTo = cam.turn;
    cam.tiltTo = cam.tilt;
    let speed = 0; // left over from a drag
    let held = false;
    // The camera as drawn, and where it was when the view changed.
    const goal = (v: CommitBarsView) =>
      v === "3d" ? { turn: cam.turn, tilt: cam.tilt, lens: LENS, deep: 1 } : v === "2d" ? { turn: 0, tilt: 90 * RAD, lens: 0, deep: 0 } : { turn: 0, tilt: 0, lens: 0, deep: 0 };
    let shot = goal(lastView);
    let shot0 = { ...shot };
    // For every week: how much it is a 3D bar and how much a stacked one, 0 to 1.
    let up = new Float32Array(0);
    let pile = new Float32Array(0);
    let up0 = up;
    let pile0 = pile;
    let hov = new Float32Array(0);
    let sel = new Float32Array(0);
    let dim = 0;
    let round = lastView === "bar" ? 1 : 0;
    let pressed = -1;
    let pressedAt = -1e9;
    const card = { x: 0, y: 0, side: 0, on: false };
    // Placement on the page for this frame.
    let S = 1;
    let OX = 0;
    let OY = 0;
    let ct = 1, st = 0, cp = 1, sp = 0, lens = 0;
    let eye: [number, number, number] = [0, 0, 0];
    let stack = 1;

    const dotAt = [0, 0];
    const place = (x: number, y: number, z: number) => {
      const xr = x * ct + z * st;
      const zr = -x * st + z * ct;
      const f = 1 / (1 - lens * (y * sp + zr * cp));
      dotAt[0] = OX + S * f * xr;
      dotAt[1] = OY - S * f * (y * cp - zr * sp);
      return dotAt;
    };

    const measure = () => {
      W = area.clientWidth;
      if (!W) return;
      H = Math.round(W < NARROW ? clamp(W * 0.86, 250, 330) : clamp(W * 0.35, 250, 400));
      area.style.height = `${H}px`;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      cv.width = Math.round(W * dpr);
      cv.height = Math.round(H * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const cols = live.current.model.weeks.length;
      const fit = Math.min(cols, W < NARROW ? Math.floor(W / NARROW_CELL) : 54);
      if (fit !== shown || known !== live.current.model) {
        shown = fit;
        fromTo = from = cols - fit; // the newest weeks
        setSpan({ shown: fit, start: from });
      }
      wake();
    };

    const slide = (to: number, now = false) => {
      fromTo = clamp(to, 0, live.current.model.weeks.length - shown);
      if (now) from = fromTo;
      setSpan((s) => (s.start === Math.round(fromTo) ? s : { ...s, start: Math.round(fromTo) }));
      wake();
    };

    /** Where the camera stands this frame, and how large the chart is, so it always fits. */
    const frame = () => {
      const { height: tall } = live.current;
      ct = Math.cos(shot.turn);
      st = Math.sin(shot.turn);
      cp = Math.cos(shot.tilt);
      sp = Math.sin(shot.tilt);
      lens = shot.lens;
      const far = 1 / Math.max(lens, 1e-5);
      eye = [-cp * st * far, sp * far, cp * ct * far];
      const flat = clamp(1 - shot.deep, 0, 1) * clamp(sp, 0, 1);
      const left = 14 + 24 * flat;
      const roomW = W - left - 14;
      const roomH = H - 64;
      stack = (roomH / (roomW / shown)) * 0.72;
      const hx = shown / 2;
      const hy = mixN(stack * (1 - sp), TALL * tall * 0.92, shot.deep);
      S = 1;
      OX = OY = 0;
      let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9;
      const hz = 3.5 * mixN(sp, 1, shot.deep);
      for (let n = 0; n < 8; n++) {
        const p = place(n & 1 ? hx : -hx, n & 2 ? hy : 0, n & 4 ? hz : -hz);
        x0 = Math.min(x0, p[0]);
        x1 = Math.max(x1, p[0]);
        y0 = Math.min(y0, p[1]);
        y1 = Math.max(y1, p[1]);
      }
      const wide = roomW / shown;
      S = Math.min(roomW / (x1 - x0), roomH / (y1 - y0), wide * 1.5);
      OX = left + roomW / 2 - (S * (x0 + x1)) / 2;
      OY = 18 + roomH / 2 - (S * (y0 + y1)) / 2;
    };

    const top: number[] = [];
    const wall: number[] = [];
    const front: number[] = [];
    const seen: boolean[] = [];
    /** One block of the drawing, ready to fill or to test a pointer against. */
    const block = (i: number, now: number) => {
      const { model: m, height: tall } = live.current;
      const c = (i / 7) | 0;
      const r = i % 7;
      const cell = m.cells[i]!;
      const at = c - from;
      const edge = clamp(Math.min(at + 1, shown - at), 0, 1);
      const g = growth(c, now) * edge;
      const u = up[c];
      const p = pile[c];
      let y = 0;
      if (p > 0) for (let k = r + 1; k < 7; k++) y += m.cells[c * 7 + k]?.day.count ?? 0;
      y *= (stack / m.maxWeek) * p * g;
      const n = cell.day.count;
      let h = (u * (n / m.max) * TALL * tall + p * (n / m.maxWeek) * stack) * g;
      const since = now - pressedAt;
      if (i === pressed && since < PRESS_MS) {
        const t = since / PRESS_MS;
        h *= 1 - 0.13 * Math.sin(t * Math.PI * 2) * (1 - t);
      }
      const x = at - (shown - 1) / 2;
      const z = (r - 3) * (1 - p * p * Math.sqrt(p));
      const size = mixN(0.3, 1, g);
      top.length = wall.length = front.length = 0;
      if (g <= 0.01) return 0;
      for (const q of RIM) {
        const p = place(x + q[0] * size, y + h, z + q[1] * size);
        top.push(p[0], p[1]);
      }
      if (h * S * cp > 0.35) {
        // The sides you can see always sit next to each other, so together they are one outline.
        for (let k = 0; k < 12; k++) seen[k] = FACE[k][0] * (eye[0] - x - RIM[k][0] * size) + FACE[k][1] * (eye[2] - z - RIM[k][1] * size) > 0;
        let start = 0;
        while (start < 12 && !(seen[start] && !seen[(start + 11) % 12])) start++;
        if (start < 12) {
          let count = 0;
          while (count < 12 && seen[(start + count) % 12]) count++;
          const side = (path: number[], a: number, b: number) => {
            for (let k = a; k <= b; k++) path.push(top[((start + k) % 12) * 2], top[((start + k) % 12) * 2 + 1]);
            for (let k = b; k >= a; k--) {
              const q = RIM[(start + k) % 12];
              const f = place(x + q[0] * size, y, z + q[1] * size);
              path.push(f[0], f[1]);
            }
          };
          side(wall, 0, count);
          let a = -1;
          let b = -1;
          for (let k = 0; k < count; k++) {
            const [nx, nz] = FACE[(start + k) % 12];
            if (Math.abs(nz) < Math.abs(nx)) continue;
            if (a < 0) a = k;
            b = k + 1;
          }
          if (a >= 0) side(front, a, b);
        }
      }
      return g;
    };

    const growth = (c: number, now: number) => {
      if (grown) return 1;
      if (born < 0) return 0;
      const wait = ((c - from) / Math.max(1, shown - 1)) * GROW_SPREAD;
      return out(clamp((now - born - wait) / GROW_MS, 0, 1));
    };

    /** Every block in the order it has to be painted: the ones furthest from the eye first. */
    const each = (visit: (i: number) => boolean | void) => {
      const m = live.current.model;
      const a = Math.max(0, Math.floor(from));
      const b = Math.min(m.weeks.length - 1, Math.ceil(from + shown - 1));
      const midC = clamp(Math.round(eye[0] + from + (shown - 1) / 2), a - 1, b + 1);
      const midR = clamp(Math.round(eye[2] + 3), -1, 7);
      const column = (c: number) => {
        for (let r = 0; r < midR; r++) if (m.cells[c * 7 + r] && visit(c * 7 + r)) return true;
        for (let r = 6; r >= Math.max(0, midR); r--) if (m.cells[c * 7 + r] && visit(c * 7 + r)) return true;
        return false;
      };
      for (let c = a; c < midC; c++) if (column(c)) return;
      for (let c = b; c >= Math.max(a, midC); c--) if (column(c)) return;
    };

    const fill = (p: number[], color: string) => {
      ctx.fillStyle = color;
      ctx.beginPath();
      ctx.moveTo(p[0], p[1]);
      for (let k = 2; k < p.length; k += 2) ctx.lineTo(p[k], p[k + 1]);
      ctx.closePath();
      ctx.fill();
    };

    const shade = (i: number) => {
      const m = live.current.model;
      const c = (i / 7) | 0;
      let base = mix(tone.levels[levelOf(m.cells[i]!.day.count, m.step)], tone.levels[levelOf(m.weeks[c].total, m.weekStep)], pile[c]);
      base = mix(base, tone.bg, DIM * dim * (1 - sel[i]) * (1 - hov[i]));
      base = mix(base, tone.over, hov[i]);
      return mix(base, tone.accent, sel[i]);
    };

    const bars = () => {
      const m = live.current.model;
      const a = Math.max(0, Math.floor(from));
      const b = Math.min(m.weeks.length - 1, Math.ceil(from + shown - 1));
      for (let c = a; c <= b; c++) {
        const w = m.weeks[c];
        const at = c - from;
        const edge = clamp(Math.min(at + 1, shown - at), 0, 1);
        const mid = OX + S * (at - (shown - 1) / 2);
        const wide = S * CELL * 2 * mixN(0.3, 1, edge);
        const big = Math.min(wide * 0.26, 5) * round;
        const own = w.first;
        const lit = Math.max(hov[own], sel[own]);
        const color = ink(shade(own));
        const tallest = (w.total / m.maxWeek) * stack * S * edge;
        ctx.fillStyle = color;
        ctx.beginPath();
        if (!w.total) {
          ctx.roundRect(mid - wide / 2, OY - 2.5, wide, 2.5, 1.25);
        } else if (lit < 0.02) {
          ctx.roundRect(mid - wide / 2, OY - tallest, wide, tallest, Math.min(big, tallest / 2));
        } else {
          // Under the pointer a week comes apart into its days.
          let y = OY;
          const gap = 2.5 * lit;
          let left = w.active;
          for (let r = 6; r >= 0; r--) {
            const n = m.cells[c * 7 + r]?.day.count ?? 0;
            if (!n) continue;
            const h = (n / w.total) * tallest;
            const seam = left < w.active ? 0.6 * (1 - lit) : 0; // no hairline while they still touch
            const small = Math.min(2 * lit, h / 2);
            const lower = left === w.active ? Math.min(big, h / 2) : small;
            const upper = left === 1 ? Math.min(big, h / 2) : small;
            ctx.roundRect(mid - wide / 2, y - h, wide, h + seam, [upper, upper, lower, lower]);
            y -= h + gap;
            left--;
          }
        }
        ctx.fill();
      }
    };

    const names = () => {
      const { model: m, month, weekday } = live.current;
      ctx.font = font;
      ctx.textBaseline = "middle";
      ctx.textAlign = "center";
      const say = (word: string, x: number, y: number, alpha: number) => {
        if (alpha < 0.02) return;
        ctx.globalAlpha = alpha;
        ctx.fillText(word, x, y);
      };
      ctx.fillStyle = ink(tone.soft);
      const seen = grown ? 1 : born < 0 ? 0 : step(0, 700, then - born);
      const near = ct < 0 ? -1 : 1;
      const facing = step(0.16, 0.5, Math.abs(ct)) * seen;
      const under = 16 / S;
      for (const { col, ms } of m.months) {
        const at = col - from;
        const p = place(at - (shown - 1) / 2, -under * cp * (1 - shot.deep), near * (3.5 + under * mixN(sp, 1.2, shot.deep)));
        const edge = m.weeks.length > shown ? step(-0.6, 0.4, at) * step(shown - 0.6, shown - 1.6, at) : 1;
        say(month(ms), Math.max(p[0], 14), p[1], facing * edge);
      }
      const flat = step(0.75, 1, sp) * (1 - shot.deep) * seen;
      ctx.textAlign = "right";
      for (const r of [1, 3, 5]) {
        const p = place(-shown / 2, 0, r - 3);
        say(weekday(r), p[0] - 5, p[1], flat);
      }
      ctx.globalAlpha = 1;
    };

    /** The top of the open bar, on the stage. */
    const tip = (i: number, now: number): [number, number] => {
      const c = (i / 7) | 0;
      if (lastView === "bar" && pile[c] > 0.99) {
        const w = live.current.model.weeks[c];
        const h = (w.total / live.current.model.maxWeek) * stack * S;
        return [OX + S * (c - from - (shown - 1) / 2), OY - h - (w.active > 1 ? (w.active - 1) * 2.5 : 0)];
      }
      block(i, now);
      let x = 0;
      let y = 1e9;
      for (let k = 0; k < top.length; k += 2) {
        x += top[k] / 12;
        y = Math.min(y, top[k + 1]);
      }
      return [x, y];
    };

    const hang = (now: number, ease: number) => {
      const el = spot.current;
      const { cursor: i, open: isOn } = live.current;
      if (!el || i < 0) {
        card.on = false;
        return false;
      }
      if (!isOn) return false;
      const [ax, ay0] = tip(i, now);
      const oy = area.offsetTop;
      const ay = ay0 + oy;
      const w = el.offsetWidth;
      const h = el.offsetHeight;
      const full = box.clientWidth;
      let x: number;
      let y: number;
      const right = ax + 22 + w <= full - 2;
      const leftFits = ax - 22 - w >= 2;
      if (full >= NARROW && (right || leftFits)) {
        // It keeps its side while the chart turns, until there is no room left there.
        if (!card.on || !card.side) card.side = right && (ax < full * 0.62 || !leftFits) ? 1 : -1;
        if (card.side > 0 && !right && leftFits) card.side = -1;
        if (card.side < 0 && !leftFits && right) card.side = 1;
        x = clamp(card.side > 0 ? ax + 22 : ax - 22 - w, 2, full - w - 2);
        y = clamp(ay - h * 0.4, oy + 2, Math.max(oy + 2, oy + H - h));
      } else {
        card.side = 0;
        x = clamp(ax - w / 2, 4, full - w - 4);
        y = Math.max(0, ay - 14 - h);
      }
      if (!card.on) {
        card.x = x;
        card.y = y;
        card.on = true;
      }
      card.x += (x - card.x) * ease;
      card.y += (y - card.y) * ease;
      const moving = Math.abs(x - card.x) + Math.abs(y - card.y) > 0.3;
      if (!moving) {
        card.x = x;
        card.y = y;
      }
      el.style.transform = `translate3d(${card.x.toFixed(2)}px, ${card.y.toFixed(2)}px, 0)`;
      el.style.setProperty("--ox", `${clamp(ax - card.x, 0, w).toFixed(1)}px`);
      el.style.setProperty("--oy", `${clamp(ay - card.y, 0, h).toFixed(1)}px`);
      return moving;
    };

    const paint = (now: number) => {
      raf = 0;
      const { model: m, view: v, intro: wantsIntro } = live.current;
      if (!onScreen || document.hidden || !W) return;
      const still = calm.matches;
      const dt = Math.min(1000, now - (then || now));
      then = now;
      const near = (ms: number) => (still ? 1 : 1 - Math.exp(-dt / ms));
      let moving = false;

      if (known !== m) {
        known = m;
        const cols = m.weeks.length;
        up = new Float32Array(cols).fill(v === "3d" ? 1 : 0);
        pile = new Float32Array(cols).fill(v === "bar" ? 1 : 0);
        up0 = up.slice();
        pile0 = pile.slice();
        hov = new Float32Array(cols * 7);
        sel = new Float32Array(cols * 7);
        lastView = v;
        tipped = -1e9;
        round = v === "bar" ? 1 : 0;
      }
      if (born < 0) {
        born = now;
        grown = !wantsIntro || still ? 1 : 0;
      }
      if (!grown) {
        if (now - born > GROW_MS + GROW_SPREAD) grown = 1;
        moving = true;
      }

      if (v !== lastView) {
        lastView = v;
        tipped = still ? -1e9 : now;
        up0 = up.slice();
        pile0 = pile.slice();
        // Unwind full turns, so it never spins on its way.
        const extra = Math.round(shot.turn / (2 * Math.PI)) * 2 * Math.PI;
        shot0 = { ...shot, turn: shot.turn - extra };
        const back = Math.round(cam.turn / (2 * Math.PI)) * 2 * Math.PI;
        cam.turn -= back;
        cam.turnTo -= back;
        speed = 0;
        round = 0;
      }
      // Turning by hand, by button, and what is left of a throw.
      if (Math.abs(speed) > 0.00002 && !held && !still) {
        cam.turnTo += speed * dt;
        speed *= Math.exp(-dt / 320);
        moving = true;
      }
      const follow = near(held ? 45 : 190);
      cam.turn += (cam.turnTo - cam.turn) * follow;
      cam.tilt += (cam.tiltTo - cam.tilt) * follow;
      if (Math.abs(cam.turnTo - cam.turn) + Math.abs(cam.tiltTo - cam.tilt) > 0.0004) moving = true;

      const t = now - tipped;
      const tipping = t < TIP_MS + TIP_SPREAD;
      const k = tipping ? inOut(clamp(t / (TIP_MS + TIP_SPREAD), 0, 1)) : 1;
      const g = goal(v);
      shot = {
        turn: mixN(shot0.turn, g.turn, k),
        tilt: mixN(shot0.tilt, g.tilt, k),
        lens: mixN(shot0.lens, g.lens, k),
        deep: mixN(shot0.deep, g.deep, k),
      };
      for (let c = 0; c < up.length; c++) {
        const wait = clamp((c - from) / Math.max(1, shown - 1), 0, 1) * TIP_SPREAD;
        const e = tipping ? inOut(clamp((t - wait) / TIP_MS, 0, 1)) : 1;
        up[c] = mixN(up0[c], v === "3d" ? 1 : 0, e);
        pile[c] = mixN(pile0[c], v === "bar" ? 1 : 0, e);
      }
      if (tipping) moving = true;
      if (v === "bar" && !tipping && round < 1) {
        round = Math.min(1, round + (still ? 1 : dt / 260));
        moving = true;
      }

      from += (fromTo - from) * near(150);
      if (Math.abs(fromTo - from) > 0.004) moving = true;
      else from = fromTo;

      const on = live.current.open ? live.current.cursor : -1;
      const over = live.current.hover >= 0 ? live.current.hover : live.current.open ? -1 : live.current.cursor;
      const same = (a: number, b: number) => b >= 0 && (v === "bar" ? ((a / 7) | 0) === ((b / 7) | 0) : a === b);
      const inQ = near(110);
      const outQ = near(70);
      const ease = (list: Float32Array, i: number, want: number) => {
        const d = want - list[i];
        if (Math.abs(d) < 0.004) list[i] = want;
        else {
          list[i] += d * (d > 0 ? inQ : outQ);
          moving = true;
        }
      };
      for (let i = 0; i < hov.length; i++) {
        ease(sel, i, same(i, on) ? 1 : 0);
        ease(hov, i, same(i, over) && !same(i, on) ? 1 : 0);
      }
      const wantDim = on >= 0 ? 1 : 0;
      dim += (wantDim - dim) * near(wantDim ? 170 : 80);
      if (Math.abs(wantDim - dim) > 0.004) moving = true;
      else dim = wantDim;
      if (now - pressedAt < PRESS_MS && !still) moving = true;

      frame();
      ctx.clearRect(0, 0, W, H);
      names();
      if (v === "bar" && !tipping && grown) bars();
      else {
        const lit = shot.deep;
        each((i) => {
          const g1 = block(i, now);
          if (!g1) return;
          const base = g1 < 1 ? mix(tone.bg, shade(i), g1) : shade(i);
          if (wall.length) {
            fill(wall, ink(mix(base, BLACK, (tone.dark ? 0.5 : 0.3) * lit)));
            if (front.length) fill(front, ink(mix(base, BLACK, (tone.dark ? 0.26 : 0.04) * lit)));
          }
          fill(top, ink(mix(base, WHITE, (tone.dark ? 0.07 : 0.2) * lit * (m.cells[i]!.day.count ? 1 : 0.2))));
        });
      }
      if (hang(now, near(95))) moving = true;
      if (moving) wake();
      else then = 0;
    };
    const wake = () => {
      if (!raf && onScreen && !document.hidden) raf = requestAnimationFrame(paint);
    };

    engine.current = {
      wake,
      theme,
      slide,
      hit(px, py, finger) {
        if (!W || !known) return -1;
        const m = live.current.model;
        if (lastView === "bar") {
          const c = Math.round((px - OX) / S + from + (shown - 1) / 2);
          return c >= from - 0.5 && c <= from + shown - 0.5 && m.weeks[c] ? m.weeks[c].last : -1;
        }
        let found = -1;
        let close = -1;
        let best = finger ? 16 : S * 0.75;
        const now = performance.now();
        each((i) => {
          if (!block(i, now)) return;
          if (inside(top, px, py) || (wall.length && inside(wall, px, py))) found = i;
          let x = 0;
          let y = 0;
          for (let k = 0; k < 24; k += 2) {
            x += top[k] / 12;
            y += top[k + 1] / 12;
          }
          const d = Math.hypot(x - px, y - py);
          if (d < best) {
            best = d;
            close = i;
          }
        });
        return found >= 0 ? found : close;
      },
      drag(dx, dy) {
        if (lastView !== "3d") {
          if (shown < live.current.model.weeks.length) {
            fromTo = clamp(fromTo - dx / S, 0, live.current.model.weeks.length - shown);
            wake();
          }
          return;
        }
        held = true;
        speed = 0;
        cam.turnTo += dx * TURN_PER_PX;
        cam.tiltTo = clamp(cam.tiltTo + dy * TURN_PER_PX * 0.8, 9 * RAD, 82 * RAD);
        setTurned(true);
        wake();
      },
      fling(vx) {
        held = false;
        if (lastView === "3d") speed = clamp(vx * TURN_PER_PX, -0.008, 0.008) * 0.55;
        else slide(Math.round(fromTo));
        wake();
      },
      turnBy(deg, more = 0) {
        speed = 0;
        cam.turnTo += deg * RAD;
        cam.tiltTo = clamp(cam.tiltTo + more * RAD, 9 * RAD, 82 * RAD);
        setTurned(true);
        wake();
      },
      home() {
        speed = 0;
        const want = live.current.turn * RAD;
        cam.turnTo = want + Math.round((cam.turn - want) / (2 * Math.PI)) * 2 * Math.PI;
        cam.tiltTo = live.current.tilt * RAD;
        setTurned(false);
        wake();
      },
      press(i) {
        pressed = i;
        pressedAt = performance.now();
        wake();
      },
    };

    const eyeOn = new IntersectionObserver(
      ([e]) => {
        onScreen = e.isIntersecting && (born >= 0 || e.intersectionRatio >= 0.2 || e.intersectionRect.height > 160);
        then = 0;
        wake();
      },
      { threshold: [0, 0.2, 0.5] },
    );
    eyeOn.observe(area);
    const size = new ResizeObserver(measure);
    size.observe(area);
    const look = new MutationObserver(theme);
    look.observe(document.documentElement, { attributes: true, attributeFilter: ["class", "style", "data-theme"] });
    const system = window.matchMedia("(prefers-color-scheme: dark)");
    system.addEventListener("change", theme);
    document.addEventListener("visibilitychange", wake);
    let gone = false;
    document.fonts?.ready.then(() => !gone && wake());
    theme();
    measure();
    return () => {
      gone = true;
      cancelAnimationFrame(raf);
      raf = -1;
      eyeOn.disconnect();
      size.disconnect();
      look.disconnect();
      system.removeEventListener("change", theme);
      document.removeEventListener("visibilitychange", wake);
      engine.current = null;
    };
  }, [hasDays, model]);

  useEffect(() => engine.current?.theme(), [color, accent]);

  /* ---------- opening and closing ---------- */

  const closing = useRef(0);
  const close = useCallback(() => {
    if (closing.current) return;
    setLeaving(true);
    closing.current = window.setTimeout(() => {
      closing.current = 0;
      setLeaving(false);
      setOpen(false);
    }, LEAVE_MS);
    onSelect?.(null);
  }, [onSelect]);
  useEffect(() => () => window.clearTimeout(closing.current), []);

  const dayFor = (i: number) => {
    if (!model) return null;
    return model.cells[week ? model.weeks[Math.floor(i / 7)].first : i]?.day ?? null;
  };
  /** Brings the day's week into the window (only on narrow screens is there anything outside it). */
  const reveal = (i: number) => {
    const c = Math.floor(i / 7);
    if (c < span.start) engine.current?.slide(c - 1);
    else if (c > span.start + span.shown - 1) engine.current?.slide(c - span.shown + 2);
  };
  const show = (i: number) => {
    window.clearTimeout(closing.current);
    closing.current = 0;
    setLeaving(false);
    setCursor(i);
    setOpen(true);
    engine.current?.press(i);
    reveal(i);
    onSelect?.(dayFor(i));
  };
  const pick = (i: number) => {
    const again = isOpen && !leaving && (week ? Math.floor(i / 7) === Math.floor(at / 7) : i === at);
    if (i < 0 || again) {
      if (isOpen) close();
    } else show(i);
  };
  const go = (by: number) => {
    if (!model) return;
    const now = at >= 0 ? at : model.last;
    const to = clamp(now + by, model.first, model.last);
    setHover(-1);
    if (to === now && at >= 0) return;
    if (isOpen) show(to);
    else {
      setCursor(to);
      reveal(to);
    }
  };

  useEffect(() => {
    if (!isOpen || leaving) return;
    const away = (e: globalThis.PointerEvent) => {
      if (!root.current?.contains(e.target as Node)) close();
    };
    const esc = (e: globalThis.KeyboardEvent) => {
      if (e.key === "Escape") close();
    };
    document.addEventListener("pointerdown", away);
    document.addEventListener("keydown", esc);
    return () => {
      document.removeEventListener("pointerdown", away);
      document.removeEventListener("keydown", esc);
    };
  }, [isOpen, leaving, close]);

  /* ---------- the pointer ---------- */

  const grab = useRef<{ id: number; x: number; y: number; far: boolean; v: number; t: number } | null>(null);
  const spotOf = (e: PointerEvent) => {
    const r = stage.current!.getBoundingClientRect();
    // The page may be scaled (a preview, a phone frame), so measure in the stage's own pixels.
    const k = stage.current!.clientWidth / r.width || 1;
    return [(e.clientX - r.left) * k, (e.clientY - r.top) * k] as const;
  };
  const down = (e: PointerEvent) => {
    if (e.button !== 0 || grab.current) return;
    grab.current = { id: e.pointerId, x: e.clientX, y: e.clientY, far: false, v: 0, t: e.timeStamp };
    engine.current?.fling(0);
  };
  const move = (e: PointerEvent) => {
    const g = grab.current;
    if (!g) {
      if (e.pointerType === "mouse") setHover(engine.current?.hit(...spotOf(e), false) ?? -1);
      return;
    }
    if (g.id !== e.pointerId) return;
    const dx = e.clientX - g.x;
    const dy = e.clientY - g.y;
    if (!g.far) {
      if (Math.hypot(dx, dy) < 5) return;
      g.far = true;
      stage.current?.setPointerCapture(e.pointerId);
      setDragging(true);
      setHover(-1);
    }
    engine.current?.drag(dx, e.pointerType === "touch" ? 0 : dy);
    const dt = Math.max(1, e.timeStamp - g.t);
    g.v = g.v * 0.6 + (dx / dt) * 0.4;
    g.x = e.clientX;
    g.y = e.clientY;
    g.t = e.timeStamp;
  };
  const lift = (e: PointerEvent, cancelled = false) => {
    const g = grab.current;
    if (!g || g.id !== e.pointerId) return;
    grab.current = null;
    setDragging(false);
    if (g.far) engine.current?.fling(e.timeStamp - g.t < 80 ? g.v : 0);
    else if (!cancelled) pick(engine.current?.hit(...spotOf(e), e.pointerType !== "mouse") ?? -1);
  };

  const keys = (e: KeyboardEvent) => {
    if (e.target !== e.currentTarget || e.altKey || e.ctrlKey || e.metaKey || !model) return;
    const turnKey = view === "3d" && e.shiftKey;
    const moves: Record<string, () => void> = {
      ArrowRight: () => (turnKey ? engine.current?.turnBy(-15) : go(7)),
      ArrowLeft: () => (turnKey ? engine.current?.turnBy(15) : go(-7)),
      ArrowUp: () => (turnKey ? engine.current?.turnBy(0, -8) : go(week ? -7 : -1)),
      ArrowDown: () => (turnKey ? engine.current?.turnBy(0, 8) : go(week ? 7 : 1)),
      Home: () => go(-1e6),
      End: () => go(1e6),
      Enter: () => pick(at >= 0 ? at : model.last),
      " ": () => pick(at >= 0 ? at : model.last),
    };
    if (!moves[e.key]) return;
    e.preventDefault();
    moves[e.key]();
  };

  const vars = {
    ...(color ? { "--icb-bar": color } : null),
    ...(accent ? { "--icb-accent": accent } : null),
    ...style,
  } as CSSProperties;

  if (!model) {
    return (
      <div ref={root} className={`icb${className ? ` ${className}` : ""}`} style={vars}>
        <style>{CSS}</style>
        <p className="icb-none">{text.none}</p>
      </div>
    );
  }

  /* ---------- the words ---------- */

  const weekSpan = (c: number) => {
    const w = model.weeks[c];
    return `${fmt.short(model.cells[w.first]!.ms)} – ${fmt.date(model.cells[w.last]!.ms)}`;
  };
  const shownCell = hover >= 0 && model.cells[hover] ? hover : at >= 0 ? at : model.last;
  const shownWeek = Math.floor(shownCell / 7);
  const count = week ? model.weeks[shownWeek].total : model.cells[shownCell]!.day.count;
  const named = week ? weekSpan(shownWeek) : fmt.day(model.cells[shownCell]!.ms);
  const spoken = at >= 0 ? at : model.last;
  const spokenCount = week ? model.weeks[Math.floor(spoken / 7)].total : model.cells[spoken]!.day.count;
  const first = model.cells[model.first]!.ms;
  const last = model.cells[model.last]!.ms;
  const hidden = model.weeks.length - span.shown;
  const turnIt = () => engine.current?.turnBy(90);

  return (
    <div ref={root} className={`icb${className ? ` ${className}` : ""}`} style={vars}>
      <style>{CSS}</style>
      <span className="icb-probe" style={{ color: "var(--icb-bg)" }} />
      <span className="icb-probe" style={{ color: "var(--icb-bar)" }} />
      <span className="icb-probe" style={{ color: "var(--icb-accent)" }} />
      <span className="icb-probe" style={{ color: "var(--icb-soft)" }} />

      {(header || views.length > 1) && (
        <div className="icb-head">
          {header ? (
            <div>
              <p className="icb-total">
                {fmt.number.format(model.total)} {many(model.total)}
              </p>
              <p className="icb-sub">
                {fmt.number.format(model.active)} {model.active === 1 ? text.activeDay : text.activeDays}
                <i> · </i>
                <span>{fmt.date(first)} – {fmt.date(last)}</span>
                {profile && (
                  <>
                    <i> · </i>
                    <a href={profile.href} target="_blank" rel="noreferrer">
                      {profile.label}
                      <svg viewBox="0 0 16 16" aria-hidden="true">
                        <path d="M4.5 11.5l7-7M5.5 4.5h6v6" />
                      </svg>
                    </a>
                  </>
                )}
              </p>
            </div>
          ) : (
            <span />
          )}
          {views.length > 1 && (
            <div className="icb-switch" role="group" aria-label="View" style={{ "--n": views.length, "--i": Math.max(0, views.indexOf(view)) } as CSSProperties}>
              <span className="icb-mark" aria-hidden="true" />
              {views.map((v) => (
                <button
                  key={v}
                  type="button"
                  aria-pressed={v === view}
                  onClick={() => {
                    if (v === view) return;
                    if (isOpen) close();
                    setHover(-1);
                    setOwnView(v);
                    onViewChange?.(v);
                  }}
                >
                  {text.views[v]}
                </button>
              ))}
            </div>
          )}
        </div>
      )}

      <div
        ref={stage}
        className="icb-stage"
        data-view={view}
        data-drag={dragging || undefined}
        style={{ height: 300 }}
        tabIndex={0}
        role="slider"
        aria-label={week ? "Commits by week" : "Commits by day"}
        aria-valuemin={1}
        aria-valuemax={week ? model.weeks.length : model.last - model.first + 1}
        aria-valuenow={week ? Math.floor(spoken / 7) + 1 : spoken - model.first + 1}
        aria-valuetext={`${week ? weekSpan(Math.floor(spoken / 7)) : fmt.long(model.cells[spoken]!.ms)}: ${spokenCount} ${many(spokenCount)}`}
        onKeyDown={keys}
        onPointerDown={down}
        onPointerMove={move}
        onPointerUp={(e) => lift(e)}
        onPointerCancel={(e) => lift(e, true)}
        onPointerLeave={() => !grab.current && setHover(-1)}
      >
        <canvas ref={canvas} aria-hidden="true" />
      </div>

      {hidden > 0 && (
        <input
          id={rangeId}
          className="icb-range"
          type="range"
          min={0}
          max={hidden}
          value={Math.min(span.start, hidden)}
          aria-label="Weeks shown"
          aria-valuetext={`${fmt.date(model.cells[model.weeks[Math.min(span.start, hidden)].first]!.ms)} on`}
          style={{ "--w": `${Math.max(12, (span.shown / model.weeks.length) * 100)}%` } as CSSProperties}
          onChange={(e) => engine.current?.slide(Number(e.target.value))}
        />
      )}

      {footer && (
        <div className="icb-foot">
          <div className="icb-key" aria-hidden="true">
            <span>{text.less}</span>
            {SHADES.map((t) => (
              <i key={t} style={{ "--t": `${t * 100}%` } as CSSProperties} />
            ))}
            <span>{text.more}</span>
          </div>
          <div className="icb-walk">
            <button type="button" className="icb-tool" aria-label={week ? "Week before" : "Day before"} disabled={spoken <= (week ? model.first + 6 - (model.first % 7) : model.first)} onClick={() => go(week ? -7 : -1)}>
              <svg viewBox="0 0 16 16" aria-hidden="true">
                <path d="M12.5 8h-9M7 4.5L3.5 8 7 11.5" />
              </svg>
            </button>
            <span className="icb-now" aria-hidden="true">
              <Roll text={named} />
              {" · "}
              <Roll text={`${fmt.number.format(count)} ${many(count)}`} />
            </span>
            <button type="button" className="icb-tool" aria-label={week ? "Week after" : "Day after"} disabled={week ? Math.floor(spoken / 7) >= model.weeks.length - 1 : spoken >= model.last} onClick={() => go(week ? 7 : 1)}>
              <svg viewBox="0 0 16 16" aria-hidden="true">
                <path d="M3.5 8h9M9 4.5L12.5 8 9 11.5" />
              </svg>
            </button>
          </div>
          <div className="icb-tools">
            <button type="button" className="icb-tool" aria-label="Back to the first angle" title="Back to the first angle" data-off={view !== "3d" || !turned ? "" : undefined} onClick={() => engine.current?.home()}>
              <svg viewBox="0 0 16 16" aria-hidden="true">
                <path d="M3 6.5h6.25a3.25 3.25 0 010 6.5H6M5.75 3.5L2.75 6.5l3 3" />
              </svg>
            </button>
            <button type="button" className="icb-tool" aria-label="Turn a quarter" title="Turn a quarter" data-off={view !== "3d" ? "" : undefined} onClick={turnIt}>
              <svg viewBox="0 0 16 16" aria-hidden="true">
                <path d="M13.25 8A5.25 5.25 0 118 2.75c1.9 0 3.3.9 4.5 2.25M12.75 2.25V5.2H9.8" />
              </svg>
            </button>
          </div>
        </div>
      )}

      {isOpen && (
        <div ref={spot} className="icb-spot">
          <Card model={model} cell={at} week={week} facts={facts} fmt={fmt} text={text} leaving={leaving} onClose={() => { close(); stage.current?.focus({ preventScroll: true }); }} />
        </div>
      )}
    </div>
  );
}

/** Text whose changed parts roll in. The ones that stay the same keep still. */
function Roll({ text }: { text: string }) {
  // Digits roll one by one, words as a whole, so their letters keep their natural spacing.
  const parts = text.match(/\d|\D+/g) ?? [];
  return (
    <span className="icb-roll">
      {parts.map((part, i) => (
        <span key={`${parts.length - i}${part}`}>{part}</span>
      ))}
    </span>
  );
}

type Fmt = {
  day: (ms: number) => string;
  long: (ms: number) => string;
  short: (ms: number) => string;
  date: (ms: number) => string;
  weekday: (ms: number) => string;
  letter: (ms: number) => string;
  hour: (h: number) => string;
  number: Intl.NumberFormat;
};

function Card({ model, cell, week, facts, fmt, text, leaving, onClose }: { model: Model; cell: number; week: boolean; facts: CommitBarsFact[]; fmt: Fmt; text: CommitBarsLabels; leaving: boolean; onClose: () => void }) {
  const c = Math.floor(cell / 7);
  const w = model.weeks[c];
  const { day, ms, streak } = model.cells[cell]!;
  const count = week ? w.total : day.count;
  const hours = week ? w.hours : day.hours;
  const peak = peakOf(hours);
  const usual = week ? model.usualWeek : model.usual;
  const title = week ? `${fmt.short(model.cells[w.first]!.ms)} – ${fmt.date(model.cells[w.last]!.ms)}` : fmt.day(ms);
  const word = count === 1 ? text.commit : text.commits;

  const rows: { key: string; label: string; value: string; peak?: boolean }[] = [];
  if (week && w.busiest >= 0) {
    const b = model.cells[w.busiest]!;
    rows.push({ key: "busiest", label: text.busiest, value: `${fmt.weekday(b.ms)}, ${fmt.number.format(b.day.count)}` });
  }
  for (const fact of facts) {
    if (fact === "peak" && peak >= 0) rows.push({ key: fact, label: text.peak, value: `${fmt.hour(peak)} – ${fmt.hour((peak + 1) % 24)}`, peak: true });
    if (fact === "streak" && count) rows.push({ key: fact, label: week ? text.activeWeek : text.streak, value: week ? `${w.active} / ${w.last - w.first + 1}` : `${streak} ${streak === 1 ? text.day : text.days}` });
    if (fact === "usual" && count && usual) rows.push({ key: fact, label: text.usual, value: `${(count / usual).toFixed(1)}×` });
  }
  if (!week) day.details?.forEach((d, i) => rows.push({ key: `own${i}`, label: d.label, value: d.value }));

  const top = hours ? Math.max(1, ...hours) : 1;
  const topDay = w.busiest >= 0 ? model.cells[w.busiest]!.day.count : 1;
  return (
    <div className="icb-card" role="group" aria-label={title} data-leaving={leaving || undefined}>
      <p className="icb-say" aria-live="polite">
        {`${title}: ${count} ${word}${peak >= 0 ? `, ${text.peak} ${fmt.hour(peak)}` : ""}`}
      </p>
      <p className="icb-date" aria-hidden="true"><Roll text={title} /></p>
      <p className="icb-count" aria-hidden="true">
        <Roll text={fmt.number.format(count)} />
        <small>{word}</small>
      </p>
      <button type="button" className="icb-x" aria-label="Close" onClick={onClose}>
        <svg viewBox="0 0 16 16" aria-hidden="true">
          <path d="M4 4l8 8M12 4l-8 8" />
        </svg>
      </button>
      {week && w.total > 0 && (
        <>
          <div className="icb-hours" data-week="" aria-hidden="true">
            {Array.from({ length: 7 }, (_, r) => {
              const n = model.cells[c * 7 + r]?.day.count ?? 0;
              return <i key={r} data-peak={c * 7 + r === w.busiest ? "" : undefined} style={{ "--v": n / topDay, "--k": r * 3 } as CSSProperties} />;
            })}
          </div>
          <div className="icb-axis" data-week="" aria-hidden="true">
            {Array.from({ length: 7 }, (_, r) => (
              <span key={r}>{fmt.letter(model.cells[w.first]!.ms + (r - (w.first % 7)) * DAY)}</span>
            ))}
          </div>
        </>
      )}
      {!week && hours && peak >= 0 && (
        <>
          <div className="icb-hours" aria-hidden="true">
            {hours.map((n, h) => (
              <i key={h} data-peak={h === peak ? "" : undefined} style={{ "--v": n / top, "--k": h } as CSSProperties} />
            ))}
          </div>
          <div className="icb-axis" aria-hidden="true">
            {[0, 6, 12, 18].map((h) => (
              <span key={h}>{fmt.hour(h)}</span>
            ))}
          </div>
        </>
      )}
      {rows.length > 0 && (
        <dl className="icb-facts">
          {rows.map((r) => (
            <div key={r.key}>
              <dt>{r.label}</dt>
              <dd data-peak={r.peak ? "" : undefined}>{r.value}</dd>
            </div>
          ))}
        </dl>
      )}
    </div>
  );
}
