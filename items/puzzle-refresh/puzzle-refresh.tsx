"use client";

import { useEffect, useRef } from "react";

/* ---------------------------------------------------------------------------
 * Puzzle Refresh
 * A refresh that breaks the page into jigsaw pieces. Over 750ms the page
 * cracks row by row from the top, then the pieces drop one by one in random
 * order and land in a loose heap along the bottom with a small bounce. After
 * a 500ms rest they lift off one by one, in random order, fly back up and
 * click into place, and the page is whole. The refresh runs while it plays.
 *
 * Browsers never run page code once a real reload has started, so the
 * animation plays first and reloads at the end. <PuzzleRefresh /> catches
 * F5, Ctrl+R and Cmd+R; call puzzleRefresh() from your own refresh button.
 * The browser's own reload button and pull-to-refresh on phones can't be
 * caught, so they reload straight away.
 *
 * Each piece is a copy of what is on screen, cut to its jigsaw outline with
 * a clip-path and moved with CSS transforms (the motion runs on the GPU).
 * Each piece holds in full only what shows inside it, and the pieces are
 * copied a few per frame, so the page never freezes on the click.
 * The sounds are made in the browser with the Web Audio API: no files.
 * Reduced motion gets a short fade instead.
 * ------------------------------------------------------------------------- */

export type PuzzleColors = {
  /** The empty screen behind the pieces. Default: the page's own background. */
  background: string;
  /** The thin line around each piece. Default: a soft black or white line. */
  edge: string;
};

export type PuzzleOrigin =
  | { x: number; y: number }
  | Element
  | { clientX: number; clientY: number; currentTarget?: EventTarget | null };

export type PuzzleOptions = {
  /** Length of the whole refresh, in ms (2500 to 8000). Default 5000. */
  duration?: number;
  /** How many pieces (6 to 100). Default: 56 on wide screens, 46 on tablets, 28 on phones. */
  pieces?: number;
  /** The page breaks from the top down; in each row, pieces nearest this go first: a click event, an element or a point. Default: the middle. */
  origin?: PuzzleOrigin | null;
  /** Only break this element and what is inside it. Default: the whole page. */
  root?: HTMLElement | null;
  /** Override the background or the edge colour. Any CSS colour, including var(--name). */
  colors?: Partial<PuzzleColors>;
  /** The crack, the clatter as pieces land and a click as each one snaps back. Default true. */
  sound?: boolean;
  /**
   * A refresh that doesn't reload the whole page, like Next.js router.refresh()
   * or refetching your data. It starts once the page is cut, so it loads while
   * the pieces fall and fly back, and the fresh page is what flies back; if it
   * is still loading when they are home, the page waits for it (up to 10s).
   * Default: a full page reload at the end (the page is fetched in the
   * background meanwhile).
   */
  refresh?: () => unknown;
};

export type PuzzleRefreshProps = Omit<PuzzleOptions, "root" | "origin"> & {
  /** Catch F5, Ctrl+R and Cmd+R. Default true. */
  keys?: boolean;
};

const DEFAULT_DURATION = 5000;

// The story at the default 5 seconds, in ms. A longer or shorter duration
// stretches every step by the same amount.
const BREAK = 750; // the page cracks into pieces, row by row from the top
const LOOSEN = 260; // each piece comes loose this slowly (inside BREAK)
const DROP_SPREAD = 1100; // the pieces drop one by one, in random order, over this long
const FALL = 620; // the longest fall, from the top of the screen to the floor
const HOP = 200; // the bounce after landing...
const HOP2 = 110; // ...and a smaller second one
const TURN = 380; // a piece takes at least this long to turn to how it lies
const REST = 500; // every piece lies still on the floor
const LIFT_SPREAD = 650; // the last piece lifts off this much after the first
const FLIGHT = 850; // each piece's flight home
const EDGE_OUT = 170; // the edge line fades once a piece is home
const MAX_WAIT = 10000; // the longest the page waits for your refresh (ms)
const FRAME_BUDGET = 7; // ms of copying per frame, so the page never freezes

const TAB = 0.1; // tab size, as a share of a piece's shorter side (tabs reach 3x this)
const JITTER = 0.04; // how much each tab wanders, so no two pieces match
const STACK = 0.08; // how much of its height each landed piece adds to the heap (they overlap a lot)
const LOUDNESS = 0.7; // 0 to 1, all the sounds

type RGB = readonly [number, number, number];

const running = new WeakMap<Element, Promise<void>>();

/** True while the puzzle plays on this root (default: the whole page). */
export function isPuzzleRunning(root?: Element | null) {
  if (typeof document === "undefined") return false;
  return running.has(root ?? document.documentElement);
}

/**
 * Breaks the page into puzzle pieces and refreshes it (a full reload, or your
 * own `refresh`). Calling it again while it plays returns the same run.
 */
export function puzzleRefresh(options: PuzzleOptions = {}): Promise<void> {
  if (typeof window === "undefined") return Promise.resolve();
  const root =
    !options.root || options.root === document.body
      ? document.documentElement
      : options.root;
  const busy = running.get(root);
  if (busy) return busy;
  // Sound may only start inside the click or key press itself.
  if (options.sound !== false) unlockAudio();
  const run = play(root, options)
    .catch(() => {
      if (root === document.documentElement && !options.refresh)
        window.location.reload();
    })
    .finally(() => running.delete(root));
  running.set(root, run);
  return run;
}

/**
 * Put it once in your root layout. It catches F5, Ctrl+R and Cmd+R and plays
 * the puzzle before the page reloads. Pressing again while it plays reloads
 * straight away. Renders nothing.
 */
export function PuzzleRefresh({
  duration,
  pieces,
  colors,
  sound,
  refresh,
  keys = true,
}: PuzzleRefreshProps) {
  const options = useRef<PuzzleOptions>({});
  options.current = { duration, pieces, colors, sound, refresh };

  useEffect(() => {
    if (!keys) return;
    const onKey = (e: KeyboardEvent) => {
      const reload =
        e.key === "F5" ||
        ((e.metaKey || e.ctrlKey) &&
          !e.shiftKey &&
          !e.altKey &&
          e.key.toLowerCase() === "r");
      if (!reload || e.defaultPrevented) return;
      if (isPuzzleRunning()) {
        // A held key repeats; only a fresh second press skips to the reload.
        if (e.repeat) e.preventDefault();
        return;
      }
      e.preventDefault();
      void puzzleRefresh(options.current);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [keys]);

  return null;
}

/* ------------------------------------------------------------------------- */

type Pt = [number, number];

type Piece = {
  /** The cell: its centre and size, in the area's own px. */
  cx: number;
  cy: number;
  cw: number;
  ch: number;
  row: number;
  /** The box that holds the piece with its tabs. */
  left: number;
  top: number;
  bw: number;
  bh: number;
  /** The jigsaw outline, in the box's own px. */
  path: string;
  /** How far its tabs reach past the cell (px). */
  pad: number;
  /** When it comes loose, from the start (ms), and how it sits once loose. */
  breakAt: number;
  lx: number;
  ly: number;
  la: number;
  ls: number;
  /** When it drops (ms after the drops begin), how far, and when it lands (ms after it drops). */
  dropAt: number;
  drop: number;
  land: number;
  hop: number;
  /** How much of the copy it may empty (see fill). */
  trim: 0 | 1 | 2;
  /** How it lies on the heap, relative to its place in the page. */
  restX: number;
  restA: number;
  z: number;
  fallEnd: number;
  /** The page's gravity, in px per ms². */
  g: number;
  /** Its elements. */
  el: HTMLDivElement;
  screen: HTMLDivElement;
  shadow: SVGSVGElement;
  edge: SVGSVGElement;
};

type Area = {
  page: boolean;
  /** The area's size in its own px. */
  w: number;
  h: number;
  /** Turns a screen rect into the area's own px. */
  local: (r: DOMRect) => { l: number; t: number; r: number; b: number };
  /** Zoom of the area (1 on a normal page). */
  k: number;
};

async function play(root: HTMLElement, options: PuzzleOptions) {
  const page = root === document.documentElement || root === document.body;
  const source = page ? document.body : root;
  const custom = typeof options.refresh === "function";
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const scale =
    clampNumber(options.duration, 2500, 8000, DEFAULT_DURATION) /
    DEFAULT_DURATION;
  const sound = options.sound !== false && !reduced;

  const area = measureArea(root, page);

  // The refresh runs while the pieces fall and fly back, never after.
  // A full reload asks for the fresh page now, so the reload at the end is quick.
  let ready = !custom;
  let asked = false;
  const startRefresh = () => {
    if (asked) return;
    asked = true;
    if (!custom) return warmUp();
    const timer = window.setTimeout(() => (ready = true), MAX_WAIT);
    Promise.resolve()
      .then(options.refresh)
      .catch(() => {})
      .finally(() => {
        ready = true;
        window.clearTimeout(timer);
      });
  };
  if (!custom) startRefresh();

  const scope = page ? document.body : root;
  const bg = toRGB(
    options.colors?.background ?? "",
    scope,
    pageColor(page ? document.body : root),
  );
  const dark = (bg[0] * 299 + bg[1] * 587 + bg[2] * 114) / 1000 < 128;
  const edgeColor =
    options.colors?.edge ??
    (dark ? "rgba(255,255,255,0.32)" : "rgba(0,0,0,0.2)");
  const shadowColor = dark ? "rgba(0,0,0,0.62)" : "rgba(0,0,0,0.26)";

  const stage = makeStage(root, page, area);
  const unblock = page ? blockScroll() : () => {};

  // The pieces are cut for this screen size. If it changes (a phone turned
  // sideways, a window resized) or the person goes back a page, stop at once.
  let stop: "resize" | "left" | "late" | null = null;
  // Every wait between steps is a plain timer on one clock, never the end of
  // an animation: a browser only moves an animation on when it redraws, and
  // once every piece lies still it may stop redrawing, so a wait on an
  // animation can last forever. A halt wakes every wait at once.
  const t0 = performance.now();
  const elapsed = () => performance.now() - t0;
  const sleepers = new Set<() => void>();
  const sleepUntil = (ms: number) =>
    new Promise<void>((resolve) => {
      if (stop) return resolve();
      const done = () => {
        window.clearTimeout(timer);
        sleepers.delete(done);
        resolve();
      };
      const timer = window.setTimeout(done, Math.max(0, ms - elapsed()));
      sleepers.add(done);
    });
  const halt = (why: "resize" | "left" | "late") => {
    if (stop) return;
    stop = why;
    for (const a of stage.el.getAnimations({ subtree: true })) {
      try {
        a.finish();
      } catch {
        a.cancel();
      }
    }
    for (const wake of [...sleepers]) wake();
  };
  // The last guard: whatever happens, the run ends. With your own refresh it
  // may also wait up to MAX_WAIT for it.
  const deadline = window.setTimeout(
    () => halt("late"),
    DEFAULT_DURATION * scale * 2.5 + (custom ? MAX_WAIT : 0),
  );
  const onResize = () => {
    const now = measureArea(root, page);
    if (now.w !== area.w || Math.abs(now.h - area.h) > 150) halt("resize");
  };
  const onLeave = () => halt("left");
  window.addEventListener("resize", onResize);
  window.addEventListener("popstate", onLeave);

  try {
    if (reduced) {
      // A short fade to the page's colour, the refresh, then back.
      startRefresh();
      stage.floor.style.background = rgb(bg);
      stage.floor.animate([{ opacity: 0 }, { opacity: 1 }], {
        duration: 320,
        easing: "ease-out",
        fill: "forwards",
      });
      await sleepUntil(320);
      await waitUntil(() => ready || !!stop || !root.isConnected);
      if (!custom && stop !== "left") return window.location.reload();
      stage.floor.animate([{ opacity: 1 }, { opacity: 0 }], {
        duration: 360,
        easing: "ease-in",
        fill: "forwards",
      });
      await sleepUntil(elapsed() + 360);
      return;
    }

    // 1. Cut the screen into pieces and copy what is on it, once.
    const origin = toPoint(options.origin, area);
    const count = Math.round(
      clampNumber(
        options.pieces,
        6,
        100,
        area.w >= 1024 ? 56 : area.w >= 640 ? 46 : 28,
      ),
    );
    const cut = cutPieces(area, count, origin, scale);
    let shot = snapshot(source, area, page, stage.el);
    const pieces = cut.map((c) =>
      makePiece(c, stage.el, area, edgeColor, shadowColor),
    );
    plan(pieces, area, scale);

    // Every step is planned in ms from the start (t0). Each animation is
    // started with a delay that lands it on its planned time.
    const animateAt = (
      el: Element,
      frames: Keyframe[],
      ms: number,
      timing: KeyframeAnimationOptions,
    ) => el.animate(frames, { ...timing, delay: Math.max(0, ms - elapsed()) });
    const audioAt = sound ? clock(t0) : null;
    if (audioAt) playCrack(audioAt(0));

    // The empty screen shows only where the pieces already hold their copy,
    // so the page itself stays on screen until every piece is ready.
    stage.floor.style.background = rgb(bg);
    stage.floor.style.clipPath = "inset(0 0 100% 0)";
    stage.floor.style.opacity = "1";

    // 2. The break: row by row from the top, each piece gets its copy
    // (a few per frame, so nothing freezes), then cracks and comes loose.
    const rows: Piece[][] = [];
    for (const p of pieces) (rows[p.row] ??= []).push(p);
    let budget = performance.now();
    let loosenEnd = 0;
    for (let r = 0; r < rows.length; r++) {
      // Behind the story (a slow phone)? Copy more per frame to catch up.
      const most = elapsed() > rows[r][0].breakAt ? FRAME_BUDGET * 2 : FRAME_BUDGET;
      for (const p of rows[r]) {
        if (performance.now() - budget > most) {
          await nextFrame();
          if (stop || !root.isConnected) break;
          budget = performance.now();
        }
        fill(p, shot, area, true);
      }
      if (stop || !root.isConnected) break;
      const last = r === rows.length - 1;
      const p0 = rows[r][0];
      stage.floor.style.clipPath = last
        ? "none"
        : `inset(0 0 ${n1(area.h - (p0.cy + p0.ch / 2 - p0.pad))}px 0)`;
      const now = elapsed();
      let first = Infinity;
      for (const p of rows[r]) {
        const start = Math.max(p.breakAt, now);
        first = Math.min(first, start);
        loosenEnd = Math.max(loosenEnd, start + LOOSEN * scale);
        animateAt(
          p.el,
          [
            { transform: pose(0, 0, 0, 1) },
            { transform: pose(p.lx, p.ly, p.la, p.ls) },
          ],
          start,
          {
            duration: LOOSEN * scale,
            easing: "cubic-bezier(0.22, 0.7, 0.3, 1)",
            fill: "forwards",
          },
        );
        animateAt(p.edge, [{ opacity: 0 }, { opacity: 1 }], start, {
          duration: LOOSEN * scale * 0.6,
          easing: "ease-out",
          fill: "forwards",
        });
        animateAt(p.shadow, [{ opacity: 0 }, { opacity: 0.4 }], start, {
          duration: LOOSEN * scale,
          fill: "forwards",
        });
      }
      if (audioAt) playTick(audioAt(first), 0.22 + Math.random() * 0.18);
    }
    if (!root.isConnected) return;
    if (stop) return finishEarly();

    // The page is cut: your refresh starts now and loads while the pieces fall.
    startRefresh();

    // 3. The drop: one by one, in random order, each piece falls to the floor.
    const dropStart = Math.max(BREAK * scale, loosenEnd, elapsed());
    let landed = 0;
    for (const p of pieces) {
      const start = dropStart + p.dropAt;
      landed = Math.max(landed, start + p.fallEnd);
      animateAt(p.el, fallFrames(p, scale), start, {
        duration: p.fallEnd,
        fill: "forwards",
      });
      animateAt(p.shadow, [{ opacity: 0.4 }, { opacity: 1 }], start, {
        duration: 160 * scale,
        fill: "forwards",
      });
      if (audioAt) {
        const strength = Math.min(1, 0.35 + p.drop / (area.h * 0.7));
        playClack(audioAt(start + p.land), 0.55 * strength);
        if (p.hop > 3)
          playClack(audioAt(start + p.land + HOP * scale), 0.16 * strength);
      }
    }

    // 4. Rest on the floor. With your own refresh, the fresh page is copied
    // into the pieces while they lie still, a few per frame so nothing
    // freezes, and the fresh page is what flies back. A piece not copied
    // again in time simply flies back with the page as it was.
    const restEnd = landed + REST * scale;
    let fresh = false;
    const refill = async () => {
      if (!custom || fresh || !ready || stop || !root.isConnected) return;
      fresh = true;
      const next = snapshot(source, area, page, stage.el);
      // A page that can't be copied light would cost too much to copy again.
      if (next.trim === 0) return;
      if (!options.colors?.background)
        stage.floor.style.background = rgb(
          pageColor(page ? document.body : root),
        );
      let budget = performance.now();
      for (const p of pieces) {
        if (performance.now() - budget > FRAME_BUDGET) {
          await nextFrame();
          if (stop || !root.isConnected) return;
          budget = performance.now();
        }
        fill(p, next, area, false);
      }
    };
    await sleepUntil(landed);
    if (!root.isConnected) return;
    if (stop) return finishEarly();
    void refill();
    await sleepUntil(restEnd);
    if (!root.isConnected) return;
    if (stop) return finishEarly();
    void refill();

    // 5. Lift off in random order, fly home and click into place. A refresh
    // that is still loading keeps loading meanwhile.
    const liftStart = Math.max(restEnd, elapsed());
    const order = shuffle(pieces.map((_, i) => i));
    let end = 0;
    order.forEach((index, rank) => {
      const p = pieces[index];
      const lift =
        liftStart +
        Math.max(
          0,
          (rank / Math.max(order.length - 1, 1)) * LIFT_SPREAD * scale +
            (Math.random() - 0.5) * 40 * scale,
        );
      const flight = FLIGHT * scale * (0.94 + Math.random() * 0.12);
      const home = lift + flight;
      end = Math.max(end, home + EDGE_OUT * scale);
      for (const el of [p.el, p.shadow, p.edge])
        el.getAnimations().forEach((a) => a.cancel());
      p.shadow.style.opacity = "1";
      p.edge.style.opacity = "1";
      // Until it lifts, it lies exactly where it landed.
      p.el.style.transform = pose(p.restX, p.drop, p.restA, 1);
      animateAt(p.el, flightFrames(p), lift, {
        duration: flight,
        fill: "forwards",
      });
      animateAt(
        p.shadow,
        [{ opacity: 1 }, { opacity: 1, offset: 0.72 }, { opacity: 0 }],
        lift,
        { duration: flight, fill: "forwards" },
      );
      animateAt(p.edge, [{ opacity: 1 }, { opacity: 0 }], home, {
        duration: EDGE_OUT * scale,
        fill: "forwards",
        easing: "ease-in",
      });
      // The flying piece goes over the heap, and lies flat once home.
      const from = elapsed();
      const total = Math.max(home + EDGE_OUT * scale - from, 1);
      const up = String(1000 + rank);
      const o1 = clamp((lift - from) / total, 0, 1);
      const o2 = clamp((home - from) / total, o1, 1);
      p.el.animate(
        [
          { zIndex: String(p.z) },
          { zIndex: String(p.z), offset: o1 },
          { zIndex: up, offset: o1 },
          { zIndex: up, offset: o2 },
          { zIndex: "0", offset: o2 },
          { zIndex: "0" },
        ],
        { duration: total, fill: "forwards" },
      );
      if (audioAt) playClick(audioAt(home), 0.42 + Math.random() * 0.2);
    });
    await sleepUntil(end + 30);
    if (!root.isConnected) return;
    if (stop) return finishEarly();

    // 6. Whole again. A refresh still loading gets the last word (up to 10s);
    // a full reload happens now, from the copy already fetched.
    if (!custom) {
      window.location.reload();
      return;
    }
    await waitUntil(() => ready || !!stop || !root.isConnected);
  } finally {
    window.clearTimeout(deadline);
    for (const wake of [...sleepers]) wake();
    unblock();
    window.removeEventListener("resize", onResize);
    window.removeEventListener("popstate", onLeave);
    // A full reload keeps the whole page on screen until the fresh one arrives.
    if (custom || stop === "left" || !root.isConnected) stage.remove();
  }

  /** Stopped early: the page under the pieces is the real one, so show it (or reload, as asked). */
  function finishEarly() {
    if (!custom && stop !== "left") window.location.reload();
  }
}

/* ------------------------------------------------------------------------- */
/* The cut                                                                    */
/* ------------------------------------------------------------------------- */

type Cut = Omit<
  Piece,
  | "el"
  | "screen"
  | "shadow"
  | "edge"
  | "dropAt"
  | "drop"
  | "land"
  | "trim"
  | "hop"
  | "restX"
  | "restA"
  | "z"
  | "fallEnd"
  | "g"
>;

/** A fresh jigsaw cut over the whole area: random tabs, every time. */
function cutPieces(
  area: Area,
  count: number,
  origin: Pt,
  scale: number,
): Cut[] {
  const { w: W, h: H } = area;
  const cols = Math.max(2, Math.round(Math.sqrt((count * W) / H)));
  const rows = Math.max(2, Math.round(count / cols));
  const cw = W / cols;
  const ch = H / rows;
  const S = Math.min(cw, ch);
  const pad = Math.ceil(S * (3 * TAB + 3 * JITTER) + 2);

  // Every inner edge once, shared by the two pieces on either side of it.
  const across: Pt[][][] = []; // [row line 1..rows-1][col]
  for (let r = 1; r < rows; r++) {
    across[r] = [];
    for (let c = 0; c < cols; c++)
      across[r][c] = tabEdge([c * cw, r * ch], [(c + 1) * cw, r * ch], S);
  }
  const down: Pt[][][] = []; // [col line 1..cols-1][row]
  for (let c = 1; c < cols; c++) {
    down[c] = [];
    for (let r = 0; r < rows; r++)
      down[c][r] = tabEdge([c * cw, r * ch], [c * cw, (r + 1) * ch], S);
  }

  const far = Math.max(origin[0], W - origin[0], 1);

  const out: Cut[] = [];
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const x0 = c * cw;
      const y0 = r * ch;
      const x1 = x0 + cw;
      const y1 = y0 + ch;
      const top = r > 0 ? across[r][c] : line([x0, y0], [x1, y0]);
      const right = c < cols - 1 ? down[c + 1][r] : line([x1, y0], [x1, y1]);
      const bottom =
        r < rows - 1 ? reverse(across[r + 1][c]) : line([x1, y1], [x0, y1]);
      const left = c > 0 ? reverse(down[c][r]) : line([x0, y1], [x0, y0]);
      const left0 = x0 - pad;
      const top0 = y0 - pad;
      const cx = x0 + cw / 2;
      const cy = y0 + ch / 2;
      const d = Math.abs(cx - origin[0]) / far;
      const rowShare = rows > 1 ? r / (rows - 1) : 0;
      out.push({
        cx,
        cy,
        cw,
        ch,
        row: r,
        left: left0,
        top: top0,
        bw: cw + pad * 2,
        bh: ch + pad * 2,
        path: toPath([top, right, bottom, left], left0, top0),
        pad,
        // Top to bottom, a row at a time; within a row, nearest the click first.
        breakAt:
          clamp(rowShare * 0.86 + d * 0.09 + Math.random() * 0.05, 0, 1) *
          (BREAK - LOOSEN) *
          scale,
        // Once loose it sinks a touch, turns a little and shrinks a hair, so
        // thin cracks open between the pieces.
        lx: (Math.random() - 0.5) * 3,
        ly: 1 + Math.random() * 2.5,
        la: (Math.random() - 0.5) * 2.4,
        ls: 0.988,
      });
    }
  }
  return out;
}

/**
 * One edge from a to b with a jigsaw tab in the middle, on a random side.
 * Points: start, then three cubic curves (control, control, end).
 */
function tabEdge(a: Pt, b: Pt, S: number): Pt[] {
  const len = Math.hypot(b[0] - a[0], b[1] - a[1]);
  const ux = (b[0] - a[0]) / len;
  const uy = (b[1] - a[1]) / len;
  const side = Math.random() < 0.5 ? 1 : -1;
  const nx = -uy * side;
  const ny = ux * side;
  const j = () => (Math.random() * 2 - 1) * JITTER;
  const [ea, eb, ec, ed, ee] = [j(), j(), j(), j(), j()];
  const t = TAB;
  const mid = len / 2 + eb * S;
  const at = (along: number, out: number): Pt => [
    a[0] + ux * along + nx * out * S,
    a[1] + uy * along + ny * out * S,
  ];
  return [
    at(0, 0),
    at(len * 0.2, ea),
    at(mid + ed * S, -t + ec),
    at(mid - t * S, t + ec),
    at(mid - (2 * t + ed) * S, 3 * t + ec),
    at(mid + (2 * t - ed) * S, 3 * t + ec),
    at(mid + t * S, t + ec),
    at(mid + ee * S, -t + ec),
    at(len * 0.8, ee),
    at(len, 0),
  ];
}

function line(a: Pt, b: Pt): Pt[] {
  return [a, a, b, b];
}

function reverse(points: Pt[]) {
  return [...points].reverse();
}

function toPath(edges: Pt[][], dx: number, dy: number) {
  const f = (p: Pt) => `${n1(p[0] - dx)} ${n1(p[1] - dy)}`;
  let d = `M ${f(edges[0][0])}`;
  for (const e of edges) {
    for (let i = 1; i + 2 < e.length; i += 3)
      d += ` C ${f(e[i])} ${f(e[i + 1])} ${f(e[i + 2])}`;
  }
  return d + " Z";
}

/* ------------------------------------------------------------------------- */
/* The fall and the flight home                                               */
/* ------------------------------------------------------------------------- */

/**
 * Where each piece lies on the heap and how it falls there. The pieces drop
 * one by one in random order; each falls under the same gravity, turns and
 * drifts on the way, and lands on whatever already lies below it. A piece
 * that lands later lies on top.
 */
function plan(pieces: Piece[], area: Area, scale: number) {
  const { w: W, h: H } = area;
  const STEP = 4;
  const heap = new Float32Array(Math.ceil(W / STEP) + 1);
  const span = (x0: number, x1: number) => [
    Math.max(0, Math.floor(x0 / STEP)),
    Math.min(heap.length - 1, Math.ceil(x1 / STEP)),
  ];
  const lastRow = Math.max(...pieces.map((p) => p.row));

  // When each piece drops: an even spread in a random order, a little uneven.
  const gap = (DROP_SPREAD * scale) / Math.max(pieces.length - 1, 1);
  shuffle([...pieces]).forEach((p, rank) => {
    p.dropAt = Math.max(0, rank * gap + (Math.random() - 0.5) * gap * 0.8);
  });

  // How each piece will lie: its turn and where along the floor.
  // One gravity for the whole page: a fall from the top takes FALL ms.
  const g = (2 * H) / Math.pow(FALL * scale, 2); // px per ms²
  const lie = new Map<Piece, { x: number; fw: number; fh: number }>();
  for (const p of pieces) {
    const bottomRow = p.row === lastRow;
    const sign = Math.random() < 0.5 ? -1 : 1;
    p.restA = bottomRow
      ? sign * (2 + Math.random() * 9)
      : sign * (8 + Math.random() * Math.random() * 70);
    const rad = (p.restA * Math.PI) / 180;
    const fw = Math.abs(p.cw * Math.cos(rad)) + Math.abs(p.ch * Math.sin(rad));
    const fh = Math.abs(p.cw * Math.sin(rad)) + Math.abs(p.ch * Math.cos(rad));
    const margin = Math.min(fw * 0.42, W / 2);
    const x = clamp(
      p.cx + (Math.random() - 0.5) * p.cw * (bottomRow ? 0.2 : 0.9),
      margin,
      W - margin,
    );
    lie.set(p, { x, fw, fh });
    p.restX = x - p.cx;
    p.g = g * (0.92 + Math.random() * 0.16);
  }

  // Build the heap in landing order. Landing depends on the heap, so it is
  // worked out twice: by drop order first, then by when each one lands.
  const settle = (list: Piece[]) => {
    heap.fill(0);
    for (const p of list) {
      const { x, fw, fh } = lie.get(p)!;
      const [a, b] = span(x - fw * 0.38, x + fw * 0.38);
      let base = 0;
      for (let k = a; k <= b; k++) base = Math.max(base, heap[k]);
      const restY = H - base - fh / 2 + p.ch * 0.06;
      p.drop = Math.max(restY - p.cy, p.ly + p.ch * 0.03);
      p.land = Math.sqrt((2 * (p.drop - p.ly)) / p.g);
      const [c, d] = span(x - fw * 0.46, x + fw * 0.46);
      for (let k = c; k <= d; k++)
        heap[k] = Math.max(heap[k], base + fh * STACK);
    }
  };
  settle([...pieces].sort((a, b) => a.dropAt - b.dropAt));
  const byLanding = [...pieces].sort(
    (a, b) => a.dropAt + a.land - (b.dropAt + b.land),
  );
  settle(byLanding);
  byLanding.forEach((p, i) => {
    p.z = i + 1;
    p.el.style.zIndex = String(p.z);
    p.hop = Math.min(p.drop * 0.045 + 1.5, p.ch * 0.1, 20);
    p.fallEnd = Math.max(p.land + (HOP + HOP2) * scale, TURN * scale);
  });
}

/** The piece's pose t ms after it drops: [x, y, turn in degrees, size]. */
function fallPose(
  p: Piece,
  t: number,
  scale: number,
): [number, number, number, number] {
  // It drifts sideways and turns, easing into how it will lie.
  const turnEnd = Math.max(p.land + HOP * scale * 0.7, TURN * scale);
  const q = clamp(t / Math.max(turnEnd, 1), 0, 1);
  const qx = clamp(t / Math.max(p.land, 1), 0, 1);
  const x = p.lx + (p.restX - p.lx) * smooth(qx);
  const a = p.la + (p.restA - p.la) * easeInOutSine(q);
  const s = p.ls + (1 - p.ls) * smooth(qx);
  let y: number;
  if (t < p.land) y = Math.min(p.ly + 0.5 * p.g * t * t, p.drop);
  else {
    const u = (t - p.land) / (HOP * scale);
    const u2 = (t - p.land - HOP * scale) / (HOP2 * scale);
    if (u < 1) y = p.drop - 4 * p.hop * u * (1 - u);
    else if (u2 < 1) y = p.drop - 4 * p.hop * 0.22 * u2 * (1 - u2);
    else y = p.drop;
  }
  return [x, y, a, s];
}

function fallFrames(p: Piece, scale: number): Keyframe[] {
  const frames: Keyframe[] = [];
  const step = 1000 / 60;
  for (let t = 0; t < p.fallEnd; t += step) {
    frames.push({
      offset: t / p.fallEnd,
      transform: pose(...fallPose(p, t, scale)),
    });
  }
  frames.push({ offset: 1, transform: pose(p.restX, p.drop, p.restA, 1) });
  return frames;
}

/**
 * The flight home: straight up off the heap first, then a curve that comes in
 * from just below its place, unwinding on the way, a little larger mid-air as
 * if lifted towards you, and slowing down so it settles in softly.
 */
function flightFrames(p: Piece): Keyframe[] {
  const x0 = p.restX;
  const y0 = p.drop;
  const dist = Math.hypot(x0, y0);
  const side = Math.random() < 0.5 ? -1 : 1;
  const c1: Pt = [x0 + side * dist * 0.06, y0 - (dist * 0.28 + p.ch * 0.35)];
  const c2: Pt = [
    (Math.random() - 0.5) * dist * 0.18,
    p.ch * 0.22 + dist * 0.12,
  ];
  const frames: Keyframe[] = [];
  const N = 54;
  for (let i = 0; i <= N; i++) {
    const u = i / N;
    const e = easeInOutCubic(u) * 0.7 + easeInOutSine(u) * 0.3;
    const m = 1 - e;
    const x =
      m * m * m * x0 + 3 * m * m * e * c1[0] + 3 * m * e * e * c2[0];
    const y =
      m * m * m * y0 + 3 * m * m * e * c1[1] + 3 * m * e * e * c2[1];
    const a = p.restA * (1 - easeInOutCubic(Math.min(u / 0.86, 1)));
    const s = 1 + 0.035 * Math.sin(Math.PI * e);
    frames.push({ offset: u, transform: pose(x, y, a, s) });
  }
  return frames;
}

function pose(x: number, y: number, a: number, s: number) {
  return `translate(${n1(x)}px, ${n1(y)}px) rotate(${n1(a)}deg) scale(${s.toFixed(4)})`;
}

/* ------------------------------------------------------------------------- */
/* The copy of the screen                                                     */
/* ------------------------------------------------------------------------- */

type Box = { l: number; t: number; r: number; b: number };

/** What we know about each element of the copy: where it is and whether it may be emptied. */
type Info = Box & { w: number; h: number; ok: boolean };

type Shot = {
  /** A copy of what is on screen. Each piece gets its own copy of this one. */
  master: HTMLElement;
  info: Map<Element, Info>;
  /** How much may be emptied without moving anything (2 all, 1 below only, 0 none). */
  trim: 0 | 1 | 2;
  /** Things a plain copy loses: canvas pictures, scroll positions, animation times. */
  canvases: [Element, HTMLCanvasElement][];
  scrolls: [Element, number, number][];
  anims: Map<Element, Map<string, number | null>>;
};

const DROP_TAGS = new Set(["SCRIPT", "NOSCRIPT", "LINK", "AUDIO"]);
const PRUNABLE = new Set([
  "block",
  "flex",
  "grid",
  "flow-root",
  "list-item",
  "inline-block",
  "inline-flex",
  "inline-grid",
]);

/**
 * Copies the page (or the element), keeping only what is on screen in full:
 * anything entirely off screen becomes an empty box of the same size, so the
 * copy stays light. If that moved anything, it copies again with less trimmed.
 */
function snapshot(
  source: HTMLElement,
  area: Area,
  page: boolean,
  stage: HTMLElement,
): Shot {
  const sr = source.getBoundingClientRect();
  const at = page
    ? area.local(sr)
    : { l: -source.clientLeft, t: -source.clientTop };
  const probe = document.createElement("div");
  Object.assign(probe.style, screenStyle(area, 0, 0));
  probe.style.visibility = "hidden";
  stage.appendChild(probe);
  const screen: Box = { l: 0, t: 0, r: area.w, b: area.h };

  let shot: Shot | null = null;
  for (const trim of [2, 1, 0] as const) {
    const pairs: [Element, Element][] = [];
    const stickies: [HTMLElement, Element][] = [];
    const info = new Map<Element, Info>();
    const master = copyTree(source, area, stage, trim, screen, pairs, stickies, info);
    Object.assign(master.style, {
      position: "absolute",
      left: `${at.l}px`,
      top: `${at.t}px`,
      width: `${source.offsetWidth}px`,
      height: `${source.offsetHeight}px`,
      margin: "0",
      boxSizing: "border-box",
      transform: "none",
      translate: "none",
      scale: "none",
      rotate: "none",
    });
    probe.replaceChildren(master);
    master.scrollTop = source.scrollTop;
    master.scrollLeft = source.scrollLeft;

    // Sticky headers and sidebars: pin each copy where the real one sits now.
    for (const [m, o] of stickies) {
      m.style.setProperty("position", "relative", "important");
      for (const side of ["top", "left", "right", "bottom"])
        m.style.setProperty(side, "auto", "important");
      const mr = m.getBoundingClientRect();
      const or = o.getBoundingClientRect();
      m.style.setProperty("top", `${(or.top - mr.top) / area.k}px`, "important");
      m.style.setProperty("left", `${(or.left - mr.left) / area.k}px`, "important");
    }

    // Scrolled boxes inside the page (a sidebar, a code block) scroll the same.
    for (const [o, m] of pairs)
      if (o !== source && (o.scrollTop || o.scrollLeft)) {
        m.scrollTop = o.scrollTop;
        m.scrollLeft = o.scrollLeft;
      }

    if (trim > 0 && !matches(pairs, probe, area)) continue;
    shot = notes(master, pairs, info, trim);
    break;
  }
  shot!.master.remove();
  probe.remove();
  return shot!;
}

function copyTree(
  source: HTMLElement,
  area: Area,
  stage: HTMLElement,
  trim: 0 | 1 | 2,
  screen: Box,
  pairs: [Element, Element][],
  stickies: [HTMLElement, Element][],
  info: Map<Element, Info>,
) {
  const master = source.cloneNode(false) as HTMLElement;
  master.removeAttribute("id");
  pairs.push([source, master]);
  // Things moved by script animations: a copy would show them unmoved, so
  // it takes their current look instead.
  const moving = new Set<Element>();
  for (const a of document.getAnimations()) {
    if (isCSSAnimation(a) || isCSSTransition(a)) continue;
    const target = (a.effect as KeyframeEffect | null)?.target;
    if (target) moving.add(target);
  }
  const walk = (from: Element, to: Element) => {
    for (let node = from.firstChild; node; node = node.nextSibling) {
      if (node.nodeType === 3) {
        to.appendChild(node.cloneNode(false));
        continue;
      }
      if (node.nodeType !== 1) continue;
      const el = node as Element;
      if (el === stage || DROP_TAGS.has(el.tagName)) continue;
      const copy = el.cloneNode(false) as Element;
      tame(copy);
      if (moving.has(el)) hold(el, copy);
      to.appendChild(copy);
      pairs.push([el, copy]);
      if (el instanceof HTMLElement) {
        const cs = getComputedStyle(el);
        if (cs.display === "none") continue;
        if (cs.position === "sticky") stickies.push([copy as HTMLElement, el]);
        // A view transition (a theme switch) breaks on a name used twice.
        if (cs.viewTransitionName && cs.viewTransitionName !== "none")
          (copy as HTMLElement).style.setProperty(
            "view-transition-name",
            "none",
            "important",
          );
        const r = area.local(el.getBoundingClientRect());
        // Exact sizes (offsetWidth rounds to whole px, and the rounding adds up
        // down the page), unless the element is itself turned or scaled.
        const plain = cs.transform === "none" && cs.scale === "none" && cs.rotate === "none";
        const w = plain ? r.r - r.l : el.offsetWidth;
        const h = plain ? r.b - r.t : el.offsetHeight;
        const it: Info = {
          ...r,
          w,
          h,
          ok:
            w > 0 &&
            h > 0 &&
            PRUNABLE.has(cs.display) &&
            cs.position !== "fixed" &&
            cs.position !== "sticky",
        };
        info.set(copy, it);
        if (outside(it, screen, trim)) {
          empty(copy as HTMLElement, it);
          continue;
        }
      }
      walk(el, copy);
    }
  };
  walk(source, master);
  return master;
}

const HELD = [
  "transform",
  "translate",
  "scale",
  "rotate",
  "opacity",
  "clip-path",
  "filter",
  "visibility",
  "background-color",
  "color",
];

/** Gives the copy the element's current look, mid animation. */
function hold(el: Element, copy: Element) {
  const cs = getComputedStyle(el);
  const style = (copy as HTMLElement | SVGElement).style;
  if (!style) return;
  for (const prop of HELD)
    style.setProperty(prop, cs.getPropertyValue(prop), "important");
}

/** Entirely outside the box, and safe to empty at this trim level? */
function outside(it: Info, box: Box, trim: 0 | 1 | 2) {
  if (!it.ok || trim === 0) return false;
  if (it.t >= box.b + 2) return true; // below
  if (trim === 1) return false;
  return it.b <= box.t - 2 || it.r <= box.l - 2 || it.l >= box.r + 2;
}

/** An element kept as an empty box of exactly its size. */
function empty(el: HTMLElement, it: Info) {
  el.replaceChildren();
  el.style.setProperty("contain", "strict", "important");
  el.style.setProperty("width", `${it.w}px`, "important");
  el.style.setProperty("height", `${it.h}px`, "important");
  el.style.setProperty("min-width", "0", "important");
  el.style.setProperty("min-height", "0", "important");
  el.style.setProperty("box-sizing", "border-box", "important");
}

/** Copies must not load, play or grab focus. */
function tame(el: Element) {
  if (el.tagName === "IFRAME") {
    el.removeAttribute("srcdoc");
    el.setAttribute("src", "about:blank");
  } else if (el.tagName === "VIDEO") {
    el.removeAttribute("autoplay");
    el.setAttribute("preload", "none");
  }
  el.removeAttribute("autofocus");
}

/** Does the copy line up with the page? Checks up to 300 things on screen. */
function matches(pairs: [Element, Element][], probe: HTMLElement, area: Area) {
  // The probe sits at the area's top left, so the copy is measured from there.
  const pr = probe.getBoundingClientRect();
  const shown = pairs.filter(([o]) => {
    if (!(o instanceof HTMLElement) || !o.offsetWidth) return false;
    const r = area.local(o.getBoundingClientRect());
    return r.b > 0 && r.t < area.h && r.r > 0 && r.l < area.w;
  });
  const step = Math.max(1, Math.floor(shown.length / 300));
  let off = 0;
  for (let i = 0; i < shown.length; i += step) {
    const [o, m] = shown[i];
    const a = area.local(o.getBoundingClientRect());
    const b = m.getBoundingClientRect();
    const bx = (b.left - pr.left) / area.k;
    const by = (b.top - pr.top) / area.k;
    if (Math.abs(a.l - bx) > 1 || Math.abs(a.t - by) > 1) off++;
    if (off > 3) return false;
  }
  return true;
}

/** Notes what a copy of the copy would lose: canvas pictures, scrolling, animation times. */
function notes(
  master: HTMLElement,
  pairs: [Element, Element][],
  info: Map<Element, Info>,
  trim: 0 | 1 | 2,
): Shot {
  const fromOriginal = new Map<Element, Element>();
  const canvases: [Element, HTMLCanvasElement][] = [];
  const scrolls: [Element, number, number][] = [];
  for (const [o, m] of pairs) {
    if (!master.contains(m)) continue;
    fromOriginal.set(o, m);
    if (o instanceof HTMLCanvasElement) canvases.push([m, o]);
    if (o.scrollTop || o.scrollLeft) scrolls.push([m, o.scrollTop, o.scrollLeft]);
  }

  // CSS animations start over in a copy; note where each one is now.
  const anims = new Map<Element, Map<string, number | null>>();
  for (const a of document.getAnimations()) {
    if (!isCSSAnimation(a)) continue;
    const target = (a.effect as KeyframeEffect | null)?.target;
    const m = target ? fromOriginal.get(target) : undefined;
    if (!m) continue;
    const t = a.currentTime;
    if (!anims.has(m)) anims.set(m, new Map());
    anims.get(m)!.set(a.animationName, typeof t === "number" ? t : null);
  }
  return { master, info, trim, canvases, scrolls, anims };
}

/**
 * Gives one piece its own copy of the screen, holding in full only what shows
 * inside that piece: everything around it is an empty box of the same size,
 * so each piece stays light. If emptying what lies above or beside the piece
 * moved anything (it can, rarely), the piece is copied again emptying only
 * what lies below it, which never moves anything. `check` only works while
 * the piece is still in its place.
 */
function fill(p: Piece, shot: Shot, area: Area, check: boolean) {
  const trim = Math.min(shot.trim, p.trim) as 0 | 1 | 2;
  const probes = copyInto(p, shot, trim, check && trim === 2);
  if (!probes) return;
  for (const [el, it] of probes) {
    const r = area.local(el.getBoundingClientRect());
    if (Math.abs(r.l - it.l) > 1 || Math.abs(r.t - it.t) > 1) {
      p.trim = 1;
      copyInto(p, shot, 1, false);
      return;
    }
  }
}

function copyInto(
  p: Piece,
  shot: Shot,
  trim: 0 | 1 | 2,
  probe: boolean,
): [Element, Info][] | null {
  const box: Box = { l: p.left, t: p.top, r: p.left + p.bw, b: p.top + p.bh };
  const back = new Map<Element, Element>();
  const kept: [Element, Info][] = [];
  const wanted = new Set<Element>([
    ...shot.scrolls.map(([m]) => m),
    ...shot.canvases.map(([m]) => m),
  ]);
  const mine = new Map<Element, Element>();
  const copy = shot.master.cloneNode(false) as HTMLElement;
  back.set(copy, shot.master);
  const walk = (from: Element, to: Element) => {
    for (let node = from.firstChild; node; node = node.nextSibling) {
      if (node.nodeType !== 1) {
        to.appendChild(node.cloneNode(false));
        continue;
      }
      const el = node as Element;
      const c = el.cloneNode(false) as Element;
      to.appendChild(c);
      back.set(c, el);
      if (wanted.has(el)) mine.set(el, c);
      const it = shot.info.get(el);
      if (it && outside(it, box, trim)) {
        empty(c as HTMLElement, it);
        continue;
      }
      if (probe && it && it.w > 0 && it.h > 0 && it.b > box.t && it.t < box.b)
        kept.push([c, it]);
      walk(el, c);
    }
  };
  walk(shot.master, copy);
  p.screen.replaceChildren(copy);

  // Put back what a copy loses: scroll positions, canvas pictures, animation times.
  for (const [m, top, left] of shot.scrolls) {
    const el = mine.get(m);
    if (el) {
      el.scrollTop = top;
      el.scrollLeft = left;
    }
  }
  for (const [m, from] of shot.canvases) {
    const to = mine.get(m);
    if (!(to instanceof HTMLCanvasElement)) continue;
    try {
      to.width = from.width;
      to.height = from.height;
      to.getContext("2d")?.drawImage(from, 0, 0);
    } catch {
      /* a canvas we can't read stays blank */
    }
  }
  freeze(copy, back, shot.anims);
  if (!probe) return null;
  // A dozen things spread through the piece are enough to tell.
  const step = Math.max(1, Math.floor(kept.length / 12));
  return kept.filter((_, i) => i % step === 0);
}

/** Stops the copy's CSS animations where the page's are, or at their end. */
function freeze(
  copy: HTMLElement,
  back: Map<Element, Element>,
  anims: Shot["anims"],
) {
  for (const a of copy.getAnimations({ subtree: true })) {
    const target = (a.effect as KeyframeEffect | null)?.target;
    const m = target ? back.get(target) : undefined;
    const t =
      isCSSAnimation(a) && m ? anims.get(m)?.get(a.animationName) : undefined;
    try {
      if (typeof t === "number") {
        a.currentTime = t;
        a.pause();
      } else a.finish();
    } catch {
      a.pause();
    }
  }
}

function isCSSAnimation(a: Animation): a is CSSAnimation {
  return typeof CSSAnimation !== "undefined" && a instanceof CSSAnimation;
}

function isCSSTransition(a: Animation): a is CSSTransition {
  return typeof CSSTransition !== "undefined" && a instanceof CSSTransition;
}

/* ------------------------------------------------------------------------- */
/* The stage and the pieces                                                   */
/* ------------------------------------------------------------------------- */

type Stage = {
  el: HTMLDivElement;
  floor: HTMLDivElement;
  remove: () => void;
};

function measureArea(root: HTMLElement, page: boolean): Area {
  if (page) {
    const w = document.documentElement.clientWidth || window.innerWidth;
    const h = window.innerHeight;
    return {
      page,
      w,
      h,
      k: 1,
      local: (r) => ({ l: r.left, t: r.top, r: r.right, b: r.bottom }),
    };
  }
  const rect = root.getBoundingClientRect();
  const k = root.offsetWidth ? rect.width / root.offsetWidth || 1 : 1;
  const ox = rect.left + root.clientLeft * k;
  const oy = rect.top + root.clientTop * k;
  return {
    page,
    w: root.clientWidth,
    h: root.clientHeight,
    k,
    local: (r) => ({
      l: (r.left - ox) / k,
      t: (r.top - oy) / k,
      r: (r.right - ox) / k,
      b: (r.bottom - oy) / k,
    }),
  };
}

/** One layer over the area. It holds the pieces and stops clicks while they move. */
function makeStage(root: HTMLElement, page: boolean, area: Area): Stage {
  const el = document.createElement("div");
  el.setAttribute("aria-hidden", "true");
  el.setAttribute("inert", "");
  el.dataset.puzzleRefresh = "stage";
  Object.assign(el.style, {
    position: page ? "fixed" : "absolute",
    left: page ? "0" : `${root.scrollLeft}px`,
    top: page ? "0" : `${root.scrollTop}px`,
    width: `${area.w}px`,
    height: `${area.h}px`,
    zIndex: "2147483647",
    overflow: "hidden",
    pointerEvents: "auto",
    touchAction: "none",
    contain: "strict",
    isolation: "isolate",
  });
  const floor = document.createElement("div");
  Object.assign(floor.style, {
    position: "absolute",
    inset: "0",
    opacity: "0",
  });
  el.appendChild(floor);

  let oldPosition: string | null = null;
  if (!page && getComputedStyle(root).position === "static") {
    oldPosition = root.style.position;
    root.style.position = "relative";
  }
  (page ? document.body : root).appendChild(el);
  return {
    el,
    floor,
    remove: () => {
      el.remove();
      if (oldPosition !== null) root.style.position = oldPosition;
    },
  };
}

function screenStyle(area: Area, left: number, top: number) {
  return {
    position: "absolute",
    left: `${left}px`,
    top: `${top}px`,
    width: `${area.w}px`,
    height: `${area.h}px`,
    overflow: "hidden",
    contain: "strict",
  } as Partial<CSSStyleDeclaration>;
}

const SVG = "http://www.w3.org/2000/svg";

function makePiece(
  cut: Cut,
  stage: HTMLElement,
  area: Area,
  edgeColor: string,
  shadowColor: string,
): Piece {
  const el = document.createElement("div");
  Object.assign(el.style, {
    position: "absolute",
    left: `${cut.left}px`,
    top: `${cut.top}px`,
    width: `${cut.bw}px`,
    height: `${cut.bh}px`,
    transformOrigin: `${cut.bw / 2}px ${cut.bh / 2}px`,
    willChange: "transform",
  });

  const S = Math.min(cut.cw, cut.ch);
  const shadow = outline(cut, { fill: shadowColor });
  Object.assign(shadow.style, {
    filter: `blur(${clamp(S * 0.035, 2, 9).toFixed(1)}px)`,
    translate: `0 ${clamp(S * 0.03, 1.5, 7).toFixed(1)}px`,
    opacity: "0",
    willChange: "opacity",
  });

  const clip = document.createElement("div");
  Object.assign(clip.style, {
    position: "absolute",
    inset: "0",
    overflow: "hidden",
    clipPath: `path("${cut.path}")`,
  });
  // A screen-sized window onto the copy, placed so this piece shows its own part.
  const screen = document.createElement("div");
  Object.assign(screen.style, screenStyle(area, -cut.left, -cut.top));
  clip.appendChild(screen);

  const edge = outline(cut, {
    fill: "none",
    stroke: edgeColor,
    "stroke-width": "1.25",
    "stroke-linejoin": "round",
  });
  Object.assign(edge.style, { opacity: "0", willChange: "opacity" });

  el.append(shadow, clip, edge);
  stage.appendChild(el);
  return {
    ...cut,
    el,
    screen,
    shadow,
    edge,
    dropAt: 0,
    drop: 0,
    land: 0,
    trim: 2,
    hop: 0,
    restX: 0,
    restA: 0,
    z: 0,
    fallEnd: 0,
    g: 0,
  };
}

function outline(cut: Cut, attrs: Record<string, string>) {
  const svg = document.createElementNS(SVG, "svg");
  svg.setAttribute("width", String(cut.bw));
  svg.setAttribute("height", String(cut.bh));
  svg.setAttribute("viewBox", `0 0 ${n1(cut.bw)} ${n1(cut.bh)}`);
  Object.assign(svg.style, {
    position: "absolute",
    inset: "0",
    overflow: "visible",
    pointerEvents: "none",
  });
  const path = document.createElementNS(SVG, "path");
  path.setAttribute("d", cut.path);
  for (const [k, v] of Object.entries(attrs)) {
    // Colours go through style, so var(--name) works too.
    if (k === "fill" || k === "stroke") path.style.setProperty(k, v);
    else path.setAttribute(k, v);
  }
  svg.appendChild(path);
  return svg;
}

/* ------------------------------------------------------------------------- */
/* Sound                                                                      */
/* ------------------------------------------------------------------------- */

let audio: AudioContext | null = null;
let noise: AudioBuffer | null = null;

/** Opens the sound system inside the click itself, because browsers only allow sound that starts from one. */
function unlockAudio() {
  try {
    if (!audio) {
      const AC =
        window.AudioContext ??
        (window as unknown as { webkitAudioContext?: typeof AudioContext })
          .webkitAudioContext;
      if (!AC) return;
      audio = new AC();
      noise = audio.createBuffer(
        1,
        Math.ceil(audio.sampleRate * 0.12),
        audio.sampleRate,
      );
      const data = noise.getChannelData(0);
      for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
    }
    if (audio.state !== "running") audio.resume().catch(() => {});
  } catch {
    audio = null;
  }
}

/** Turns ms after `start` (a performance.now() time) into the sound clock. */
function clock(start: number) {
  const ac = audio;
  if (!ac || !noise) return null;
  const base = ac.currentTime + (start - performance.now()) / 1000 + 0.01;
  return (ms: number) => Math.max(ac.currentTime, base + ms / 1000);
}

function burst(
  t: number,
  level: number,
  filter: BiquadFilterType,
  freq: number,
  q: number,
  decay: number,
) {
  const ac = audio!;
  const src = ac.createBufferSource();
  src.buffer = noise;
  const f = ac.createBiquadFilter();
  f.type = filter;
  f.frequency.value = freq;
  f.Q.value = q;
  const g = ac.createGain();
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(Math.max(level * LOUDNESS, 0.0002), t + 0.002);
  g.gain.exponentialRampToValueAtTime(0.0001, t + decay);
  src.connect(f).connect(g).connect(ac.destination);
  src.start(t, Math.random() * 0.06);
  src.stop(t + decay + 0.02);
}

function tone(t: number, level: number, from: number, to: number, decay: number) {
  const ac = audio!;
  const o = ac.createOscillator();
  o.type = "sine";
  o.frequency.setValueAtTime(from, t);
  o.frequency.exponentialRampToValueAtTime(to, t + decay);
  const g = ac.createGain();
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(Math.max(level * LOUDNESS, 0.0002), t + 0.003);
  g.gain.exponentialRampToValueAtTime(0.0001, t + decay);
  o.connect(g).connect(ac.destination);
  o.start(t);
  o.stop(t + decay + 0.02);
}

/** The first crack: a dry snap with a low knock under it. */
function playCrack(t: number) {
  try {
    burst(t, 0.7, "highpass", 1800, 0.7, 0.035);
    tone(t, 0.35, 190, 70, 0.11);
  } catch {
    /* no sound: the refresh still works */
  }
}

/** A small crackle as each crack line runs out. */
function playTick(t: number, level: number) {
  try {
    burst(t, level, "bandpass", 2600 + Math.random() * 2600, 1.4, 0.012);
  } catch {
    /* no sound */
  }
}

/** A piece landing: a short wooden clack. */
function playClack(t: number, level: number) {
  try {
    burst(t, level, "bandpass", 900 + Math.random() * 900, 3.2, 0.05);
    tone(t, level * 0.6, 260 + Math.random() * 120, 120, 0.06);
  } catch {
    /* no sound */
  }
}

/** A piece clicking into place. */
function playClick(t: number, level: number) {
  try {
    burst(t, level, "bandpass", 3200 + Math.random() * 1200, 2.2, 0.016);
    tone(t, level * 0.45, 1300 + Math.random() * 300, 900, 0.03);
  } catch {
    /* no sound */
  }
}

/* ------------------------------------------------------------------------- */
/* Small helpers                                                              */
/* ------------------------------------------------------------------------- */

/** A full reload: ask for the fresh page now, so the reload at the end is quick. */
function warmUp() {
  try {
    void fetch(window.location.href, {
      cache: "reload",
      credentials: "same-origin",
    }).catch(() => {});
  } catch {
    /* nothing to warm */
  }
}

function toPoint(origin: PuzzleOrigin | null | undefined, area: Area): Pt {
  const mid: Pt = [area.w / 2, area.h / 2];
  if (!origin) return mid;
  const fromRect = (el: Element): Pt => {
    const r = area.local(el.getBoundingClientRect());
    return [(r.l + r.r) / 2, (r.t + r.b) / 2];
  };
  if (origin instanceof Element) return fromRect(origin);
  if ("clientX" in origin) {
    // A keyboard "click" has no pointer: use the button itself.
    if (
      origin.clientX === 0 &&
      origin.clientY === 0 &&
      origin.currentTarget instanceof Element
    )
      return fromRect(origin.currentTarget);
    const r = area.local(new DOMRect(origin.clientX, origin.clientY, 0, 0));
    return [clamp(r.l, 0, area.w), clamp(r.t, 0, area.h)];
  }
  const r = area.local(new DOMRect(origin.x, origin.y, 0, 0));
  return [clamp(r.l, 0, area.w), clamp(r.t, 0, area.h)];
}

function waitUntil(done: () => boolean) {
  return new Promise<void>((resolve) => {
    const check = () => (done() ? resolve() : window.setTimeout(check, 50));
    check();
  });
}

/** The next frame, or 100ms in a hidden tab (where frames stop). */
function nextFrame() {
  return new Promise<void>((resolve) => {
    requestAnimationFrame(() => resolve());
    window.setTimeout(resolve, 100);
  });
}

/** While the whole page is in pieces, it shouldn't scroll under them. */
function blockScroll() {
  const stop = (e: Event) => e.preventDefault();
  const keys = (e: KeyboardEvent) => {
    if (
      [" ", "ArrowUp", "ArrowDown", "PageUp", "PageDown", "Home", "End"].includes(
        e.key,
      )
    )
      e.preventDefault();
  };
  window.addEventListener("wheel", stop, { passive: false });
  window.addEventListener("touchmove", stop, { passive: false });
  window.addEventListener("keydown", keys);
  return () => {
    window.removeEventListener("wheel", stop);
    window.removeEventListener("touchmove", stop);
    window.removeEventListener("keydown", keys);
  };
}

/** The colour behind the area: the first painted background up the tree. */
function pageColor(el: Element | null): RGB {
  let node: Element | null = el;
  while (node) {
    const c = getComputedStyle(node).backgroundColor;
    if (!isClear(c)) return parseRGB(c) ?? [255, 255, 255];
    node = node.parentElement;
  }
  return [255, 255, 255];
}

function isClear(color: string) {
  return (
    color === "transparent" ||
    /,\s*0(\.0+)?\)$/.test(color) ||
    /\/\s*0(\.0+)?\)$/.test(color)
  );
}

/** Any CSS colour (hex, rgb, var(--name), oklch...) as plain red, green, blue. */
function toRGB(value: string, scope: Element, fallback: RGB): RGB {
  if (!value) return fallback;
  const probe = document.createElement("span");
  probe.style.color = value;
  probe.style.display = "none";
  scope.appendChild(probe);
  const computed = getComputedStyle(probe).color;
  probe.remove();
  const direct = parseRGB(computed);
  if (direct) return direct;
  // Colours outside sRGB come back as oklch() or color(); let a canvas convert them.
  try {
    const c = document.createElement("canvas");
    c.width = c.height = 1;
    const x = c.getContext("2d", { willReadFrequently: true });
    if (!x) return fallback;
    x.fillStyle = computed;
    x.fillRect(0, 0, 1, 1);
    const [r, g, b] = x.getImageData(0, 0, 1, 1).data;
    return [r, g, b];
  } catch {
    return fallback;
  }
}

function parseRGB(c: string): RGB | null {
  const m = c.match(/rgba?\(\s*([\d.]+)[,\s]+([\d.]+)[,\s]+([\d.]+)/);
  return m ? [Number(m[1]), Number(m[2]), Number(m[3])] : null;
}

function rgb(c: RGB) {
  return `rgb(${c[0]},${c[1]},${c[2]})`;
}

function shuffle<T>(list: T[]) {
  for (let i = list.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [list[i], list[j]] = [list[j], list[i]];
  }
  return list;
}

function clampNumber(
  v: number | undefined,
  min: number,
  max: number,
  fallback: number,
) {
  return typeof v === "number" && Number.isFinite(v)
    ? Math.min(Math.max(v, min), max)
    : fallback;
}

const clamp = (v: number, a: number, b: number) => Math.min(Math.max(v, a), b);
const n1 = (v: number) => (Number.isFinite(v) ? Math.round(v * 10) / 10 : 0);
const smooth = (t: number) => t * t * (3 - 2 * t);
const easeInOutSine = (t: number) => -(Math.cos(Math.PI * t) - 1) / 2;
const easeInOutCubic = (t: number) =>
  t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
