"use client";

import {
  useEffect,
  useRef,
  useState,
  type CSSProperties,
  type FocusEvent as ReactFocusEvent,
  type KeyboardEvent as ReactKeyboardEvent,
  type MouseEvent as ReactMouseEvent,
  type PointerEvent as ReactPointerEvent,
} from "react";

/**
 * Satellite Gallery
 * A small pile of pictures. Point at it (or tap it) and the pile spreads into an orbit in 3D:
 * one picture stays big in the middle and the others circle around it, nearer and bigger in
 * front, smaller and paler behind. They never cover the middle picture or each other.
 * Drag to turn the orbit, click a picture to bring it to the middle. One file, React only.
 */

export type SatelliteImage = {
  /** Picture address. */
  src: string;
  /** Says what the picture shows. Read by screen readers. */
  alt: string;
};

export type SatelliteGalleryProps = {
  images: SatelliteImage[];
  /** Which picture is in the middle. Change it and that picture flies in. */
  active?: number;
  /** Called when someone brings another picture to the middle. */
  onChange?: (index: number) => void;
  /** Leave it out and it opens on hover, tap or focus. true keeps the orbit open, false keeps the pile. */
  open?: boolean;
  /** How fast the orbit turns on its own, in degrees a second. 0 keeps it still until dragged. */
  speed?: number;
  /** Corner radius of the middle picture, in px. The others shrink with it. */
  radius?: number;
  /** Height of the gallery. Any CSS height. */
  height?: number | string;
  className?: string;
  style?: CSSProperties;
  "aria-label"?: string;
};

/* ---------- Tuning (the design and its timing) ---------- */
const OPEN_MS = 1250; // each picture travels from the pile to its place
const OPEN_STAGGER = 34; // between pictures
const CLOSE_MS = 440; // back into the pile, quicker than it came
const SWAP_MS = 950; // a picked picture trades places with the middle one
const LEAVE_MS = 160; // the pointer may slip out this long before it closes
const BOW = 0.24; // paths bend this much of their length, always clockwise
const SPEED = 12; // deg a second, one turn in 30 seconds
const HOVER_SLOW = 0.12; // pointing at a circling picture slows the orbit, so it is easy to pick
const SETTLE = 0.8; // s: a throw eases back to the turning speed
const THROW_MAX = 1.1; // turns a second
const DRAG_START = 5; // px before a press becomes a drag
const KEY_EASE = 5; // arrow keys glide one place
const ASPECT = 1.3; // picture height / width
const DEPTH = 0.34; // how strong the perspective is: front pictures 1.5x, back ones 0.75x
const SQUARE = 0.82; // 1 is a plain ellipse; lower gives the corners of the middle picture more room
const SIZES = [0.46, 0.42, 0.38, 0.34, 0.3, 0.26, 0.22, 0.18, 0.14]; // circling pictures, against the middle one
const CLEAR = 9; // px always free around the middle picture
const APART = 7; // px always free between two circling pictures
const EDGE = 18; // px free at the edges of the box
const TURN = 44; // deg: pictures at the sides turn away, like on the outside of a globe
const VIEW = 2.7; // how close the eye is to each picture, in picture heights: lower bends them more
const FADE = 0.5; // the furthest picture fades this much into the page
const LIFT = 0.07; // a picture under the pointer comes this much closer
const LEAN = 9; // deg: the middle picture leans toward the pointer
const SWAY = 5; // deg: with no pointer over it, it sways this much
const EASE = (t: number) => 1 - Math.pow(1 - Math.pow(t, 1.4), 3.4); // leaves softly, lands softly
const EASE_CLOSE = (t: number) => 1 - Math.pow(1 - t, 3);
// The pile: how each picture under the top one peeks out (x and y as a share of the width, deg).
const PILE = [
  [0, 0, -2],
  [0.055, -0.035, 4],
  [0.1, -0.07, 8],
  [0.03, -0.1, -5],
  [0.13, -0.03, 11],
];

const STEPS = 180;
const clamp = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v));
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const wrap = (v: number) => ((v % 1) + 1) % 1;
const f2 = (v: number) => Math.round(v * 100) / 100;

type Spot = { x: number; y: number; s: number; near: number };
type Pose = { x: number; y: number; s: number; rx: number; ry: number; rz: number; fade: number };
type Plan = {
  /** Middle picture height, in px. */
  size: number;
  /** Circling picture height before perspective, against the middle one. */
  share: number;
  /** Lifts everything so the whole orbit sits in the middle of the box. */
  lift: number;
  /** Length of the orbit, in px. */
  around: number;
  halfW: number;
  /** A place on the orbit: 0 is the nearest point, then clockwise. */
  at: (u: number) => Spot;
  /** The place on the orbit in the direction of a point (from the middle picture's centre). */
  toward: (x: number, y: number) => number;
};

/** The orbit for one size of picture, or null when something would touch. */
function tryOrbit(w: number, h: number, count: number, size: number, share: number): Plan | null {
  const near = 1 / (1 - DEPTH);
  const far = 1 / (1 + DEPTH);
  const midW = size / ASPECT;
  const smallH = size * share;
  const smallW = smallH / ASPECT;
  // Room above and below the middle picture. In a tall box (a phone) the orbit may stand up more.
  const room = (h - EDGE * 2 - size - smallH * (near + far)) / 2;
  if (room < CLEAR) return null;
  const gap = Math.min(room, size * (w < h ? 0.7 : 0.32));
  const front = size / 2 + gap + (smallH * near) / 2;
  const back = size / 2 + gap + (smallH * far) / 2;
  const deep = (front + back) / (near + far);
  const shift = deep * near - front;
  const wide = Math.min(w / 2 - EDGE - smallW * 0.56, size * 1.7);
  if (wide < midW / 2 + CLEAR + smallW / 2) return null;

  const spots: Spot[] = [];
  for (let i = 0; i < STEPS; i++) {
    const a = (i / STEPS) * Math.PI * 2;
    const sin = Math.sin(a);
    const cos = Math.cos(a);
    const s = 1 / (1 - DEPTH * cos);
    spots.push({
      x: -wide * Math.sign(sin) * Math.pow(Math.abs(sin), SQUARE) * lerp(1, s, 0.3),
      y: deep * Math.sign(cos) * Math.pow(Math.abs(cos), SQUARE) * s - shift,
      s,
      near: (cos + 1) / 2,
    });
  }
  // Walk the orbit in picture sizes, not degrees, so the pictures keep the same space between them all the way round.
  const walked = [0];
  let around = 0;
  for (let i = 1; i <= STEPS; i++) {
    const a = spots[i - 1];
    const b = spots[i % STEPS];
    const s = (a.s + b.s) / 2;
    walked.push(walked[i - 1] + Math.hypot((b.x - a.x) / (smallW * s), (b.y - a.y) / (smallH * s)));
    around += Math.hypot(b.x - a.x, b.y - a.y);
  }
  const total = walked[STEPS];
  const at = (u: number): Spot => {
    const goal = wrap(u) * total;
    let lo = 0;
    let hi = STEPS;
    while (hi - lo > 1) {
      const mid = (lo + hi) >> 1;
      if (walked[mid] <= goal) lo = mid;
      else hi = mid;
    }
    const t = (goal - walked[lo]) / (walked[hi] - walked[lo] || 1);
    const a = spots[lo];
    const b = spots[hi % STEPS];
    return { x: lerp(a.x, b.x, t), y: lerp(a.y, b.y, t), s: lerp(a.s, b.s, t), near: lerp(a.near, b.near, t) };
  };

  // Turn it once all the way round and measure: nothing may touch the middle picture or its neighbour.
  // Grown by LIFT, so a picture under the pointer has its room too.
  const grown = 1 + LIFT;
  for (let k = 0; k < 90; k++) {
    const a = at(k / 90);
    const aw = (smallW * a.s * grown) / 2;
    const ah = (smallH * a.s * grown) / 2;
    if (Math.max(Math.abs(a.x) - midW / 2 - aw, Math.abs(a.y) - size / 2 - ah) < CLEAR) return null;
    if (Math.abs(a.x) + aw > w / 2 - 2) return null;
    if (count > 1) {
      const b = at(k / 90 + 1 / count);
      const dx = Math.abs(a.x - b.x) - aw - (smallW * b.s) / 2;
      const dy = Math.abs(a.y - b.y) - ah - (smallH * b.s) / 2;
      if (Math.max(dx, dy) < APART) return null;
    }
  }

  const angles = spots.map((p) => Math.atan2(p.y, p.x));
  const toward = (x: number, y: number) => {
    const a = Math.atan2(y, x);
    const part = (v: number) => Math.atan2(Math.sin(v), Math.cos(v));
    for (let i = 0; i < STEPS; i++) {
      const from = part(a - angles[i]);
      const step = part(angles[(i + 1) % STEPS] - angles[i]);
      if (from >= 0 && from < step) return lerp(walked[i], walked[i + 1], from / step) / total;
    }
    return 0;
  };
  const top = back + (smallH * far) / 2;
  const bottom = front + (smallH * near) / 2;
  return { size, share, lift: (top - bottom) / 2, around, halfW: wide, at, toward };
}

/** The biggest pictures that fit this box without touching, at every point of the turn. */
function planOrbit(w: number, h: number, count: number): Plan {
  let best: Plan | null = null;
  let score = 0;
  const most = Math.min(340, h - EDGE * 2, (w - EDGE * 2) * ASPECT);
  for (let size = most; size > 24; size *= 0.94) {
    for (const share of SIZES) {
      // A big middle picture counts most, but not at the price of tiny ones around it.
      const points = size * Math.pow(share, 0.9);
      if (points <= score) break;
      const plan = tryOrbit(w, h, count, size, share);
      if (plan) {
        best = plan;
        score = points;
        break;
      }
    }
  }
  const still: Spot = { x: 0, y: 0, s: 1, near: 0 };
  // Nothing fits (a tiny box, or far too many pictures): they wait behind the middle one.
  return best ?? { size: Math.max(24, most * 0.8), share: 0.8, lift: 0, around: 1000, halfW: 1, at: () => still, toward: () => 0 };
}

const CSS = `
.isg-root{position:relative;width:100%;color:var(--foreground,var(--fg,currentColor));user-select:none;-webkit-user-select:none;-webkit-touch-callout:none;-webkit-tap-highlight-color:transparent;touch-action:pan-y}
.isg-root[data-open]{cursor:grab}
.isg-root[data-drag],.isg-root[data-drag] .isg-card{cursor:grabbing}
:where(.isg-root) button{appearance:none;border:0;margin:0;padding:0;background:none;font:inherit;color:inherit}
.isg-root .isg-card{position:absolute;left:50%;top:50%;width:var(--isg-w,154px);height:var(--isg-h,200px);margin:calc(var(--isg-h,200px)/-2) 0 0 calc(var(--isg-w,154px)/-2);border-radius:var(--isg-r);outline:none;cursor:pointer;touch-action:pan-y}
.isg-root[data-open] .isg-card[aria-current]{cursor:grab}
.isg-root[data-live] .isg-card{will-change:transform}
.isg-root:not([data-ready]) .isg-card:not([aria-current]){visibility:hidden}
.isg-face{position:absolute;inset:0;border-radius:inherit;overflow:hidden;background:color-mix(in srgb,currentColor 10%,transparent);pointer-events:none}
.isg-shadow{position:absolute;inset:0;border-radius:inherit;pointer-events:none;box-shadow:0 1px 3px rgba(0,0,0,.16),0 14px 28px -12px rgba(0,0,0,.42)}
.isg-face img{position:absolute;inset:0;width:100%;height:100%;max-width:none;object-fit:cover;pointer-events:none;user-select:none;-webkit-user-select:none;-webkit-user-drag:none}
.isg-fade{position:absolute;inset:0;background:var(--background,var(--bg,Canvas));opacity:0}
.isg-shine{position:absolute;inset:-30%;opacity:0;background:radial-gradient(closest-side,rgba(255,255,255,.2),rgba(255,255,255,0));mix-blend-mode:soft-light}
.isg-face::after{content:"";position:absolute;inset:0;border-radius:inherit;box-shadow:inset 0 0 0 1px color-mix(in srgb,currentColor 12%,transparent)}
.isg-root .isg-card:focus-visible .isg-shadow{outline:2px solid currentColor;outline-offset:3px}
`;

type Engine = {
  setOpen: (open: boolean) => void;
  pick: (index: number) => void;
  nudge: (places: number) => void;
  down: (e: ReactPointerEvent) => void;
  move: (e: ReactPointerEvent) => void;
  up: (e: ReactPointerEvent) => void;
  leave: () => void;
  /** True right after a drag, so letting go is not a click. */
  dragged: () => boolean;
};

export function SatelliteGallery({
  images,
  active,
  onChange,
  open: openProp,
  speed = SPEED,
  radius = 16,
  height = 520,
  className,
  style,
  "aria-label": ariaLabel = "Gallery",
}: SatelliteGalleryProps) {
  const count = images.length;
  const safe = (i: number | undefined) => (Number.isFinite(i) ? clamp(Math.round(i as number), 0, Math.max(0, count - 1)) : 0);
  const [middle, setMiddle] = useState(() => safe(active));
  const [wanted, setWanted] = useState(false);
  const open = openProp ?? wanted;
  const shown = Math.min(middle, Math.max(0, count - 1));

  const rootRef = useRef<HTMLDivElement>(null);
  const engine = useRef<Engine | null>(null);
  const leaveTimer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const touch = useRef(false);
  // The newest values, read by the running loop without restarting it.
  const live = useRef({ speed: SPEED, open, middle: shown });
  live.current = { speed: Number.isFinite(speed) ? clamp(speed, -360, 360) : SPEED, open, middle: shown };

  const srcKey = images.map((i) => i.src).join("\n");

  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;
    const cards = Array.from(root.querySelectorAll<HTMLElement>(":scope > .isg-card"));
    const n = cards.length;
    if (!n) return;
    const fades = cards.map((c) => c.querySelector<HTMLElement>(".isg-fade")!);
    const shines = cards.map((c) => c.querySelector<HTMLElement>(".isg-shine")!);
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)");
    const ring = Math.max(1, n - 1);

    // A picture that can't load keeps its soft placeholder, never the broken icon.
    const cleanups: (() => void)[] = [];
    cards.forEach((c) => {
      const img = c.querySelector("img");
      if (!img) return;
      const broken = () => (img.style.visibility = "hidden");
      if (img.complete && !img.naturalWidth) broken();
      img.addEventListener("error", broken);
      cleanups.push(() => img.removeEventListener("error", broken));
    });

    let isOpen = live.current.open;
    let mid = Math.min(live.current.middle, n - 1);
    // Every other picture has a place on the orbit, in order after the middle one.
    const place = cards.map((_, i) => ((i - mid + n) % n) - 1);
    let plan = planOrbit(600, 520, ring);
    let phase = 0.5 / ring; // start between two pictures, so none sits right under the middle one
    let velocity = live.current.speed / 360;
    let way = Math.sign(velocity) || 1;
    let pending = 0;
    let hovered = -1;
    let clock = 0;
    let last = 0;
    let raf = 0;
    let onScreen = false;
    const pointer = { x: 0, y: 0, in: false };
    const lean = { x: 0, y: 0, on: 0 };
    const zero = (): Pose => ({ x: 0, y: 0, s: 1, rx: 0, ry: 0, rz: 0, fade: 0 });
    const now = cards.map(zero);
    const from = cards.map(zero);
    const lifts = cards.map(() => 0);
    const trip = cards.map(() => ({ start: -1e9, ms: 1, ease: EASE, out: false }));

    const target = (i: number): Pose => {
      const k = place[i];
      if (!isOpen || ring < 1) {
        const p = PILE[Math.min(k + 1, PILE.length - 1)];
        const w = plan.size / ASPECT;
        return { x: p[0] * w, y: plan.lift + p[1] * w, s: k < 0 ? 1 : 0.97, rx: 0, ry: 0, rz: p[2], fade: k < 0 ? 0 : Math.min(0.3, 0.06 * (k + 1)) };
      }
      if (k < 0) return { x: 0, y: plan.lift, s: 1, rx: lean.y, ry: lean.x, rz: 0, fade: 0 };
      const at = plan.at(phase + k / ring);
      return {
        x: at.x,
        y: at.y + plan.lift,
        s: at.s * plan.share,
        rx: lerp(-5, 7, at.near),
        ry: (at.x / plan.halfW) * TURN,
        rz: 0,
        fade: FADE * Math.pow(1 - at.near, 1.3),
      };
    };

    const send = (i: number, ms: number, delay: number, ease: (t: number) => number, out = false) => {
      from[i] = { ...now[i] };
      trip[i] = reduce.matches ? { start: -1e9, ms: 1, ease, out: false } : { start: clock + delay, ms, ease, out };
    };

    /** Moves time on by dt seconds and draws. Returns false once nothing moves any more. */
    const frame = (dt: number) => {
      clock += dt * 1000;
      const calm = reduce.matches;
      const auto = calm ? 0 : Math.abs(live.current.speed / 360) * way * (hovered >= 0 && place[hovered] >= 0 ? HOVER_SLOW : 1);
      if (isOpen && !drag?.moved) {
        velocity += (auto - velocity) * (1 - Math.exp(-dt / (SETTLE / 2.5)));
        if (calm) velocity = 0;
        const glide = calm ? pending : pending * (1 - Math.exp(-dt * KEY_EASE));
        pending -= glide;
        phase = wrap(phase + velocity * dt + glide);
      }

      // The middle picture leans toward the pointer, and sways a little when there is none.
      const follow = 1 - Math.exp(-dt * 6);
      const sway = clock / 1000;
      const wantX = calm ? 0 : pointer.in ? clamp(pointer.x / (plan.halfW || 1), -1, 1) * LEAN : Math.sin(sway * 0.8) * SWAY;
      const wantY = calm ? 0 : pointer.in ? clamp(-pointer.y / plan.size, -1, 1) * LEAN : Math.cos(sway * 0.6) * SWAY * 0.5;
      lean.x += ((isOpen ? wantX : 0) - lean.x) * follow;
      lean.y += ((isOpen ? wantY : 0) - lean.y) * follow;
      lean.on += ((isOpen && !calm ? 1 : 0) - lean.on) * follow;

      let busy = false;
      const view = plan.size * VIEW;
      for (let i = 0; i < n; i++) {
        const goal = target(i);
        const t = trip[i];
        const raw = clamp((clock - t.start) / t.ms, 0, 1);
        const p = now[i];
        const f = from[i];
        if (raw < 1) {
          busy = true;
          const e = t.ease(raw);
          const bend = Math.sin(Math.PI * e) * BOW;
          const dx = goal.x - f.x;
          const dy = goal.y - f.y;
          p.x = f.x + dx * e + dy * bend;
          p.y = f.y + dy * e - dx * bend;
          p.s = lerp(f.s, goal.s, e);
          p.rx = lerp(f.rx, goal.rx, e);
          p.ry = lerp(f.ry, goal.ry, e);
          p.rz = lerp(f.rz, goal.rz, e);
          p.fade = lerp(f.fade, goal.fade, e);
        } else {
          Object.assign(p, goal);
          t.out = false;
        }
        const up = isOpen && hovered === i && place[i] >= 0 ? 1 : 0;
        lifts[i] += (up - lifts[i]) * (calm ? 1 : 1 - Math.exp(-dt * (up ? 7 : 12)));
        if (lifts[i] > 0.002 && !isOpen) busy = true;
        const s = p.s * (1 + LIFT * lifts[i]);
        const c = cards[i];
        c.style.transform = `translate3d(${f2(p.x)}px,${f2(p.y)}px,0) perspective(${Math.round(Math.max(120, view * p.s))}px) rotateX(${f2(p.rx)}deg) rotateY(${f2(p.ry)}deg) rotateZ(${f2(p.rz)}deg) scale(${Math.round(s * 1e4) / 1e4})`;
        // The middle picture is always on top. The one leaving it goes under everything on its way out.
        c.style.zIndex = String(place[i] < 0 ? 1000 : t.out ? 0 : isOpen ? 100 + Math.round(p.s * 200) : 900 - place[i]);
        fades[i].style.opacity = String(f2(p.fade * (1 - lifts[i])));
        const shine = place[i] < 0 ? lean.on : 0;
        shines[i].style.opacity = String(f2(shine));
        if (shine > 0.01) shines[i].style.transform = `translate(${f2(lean.x * 3)}%,${f2(-lean.y * 3 - 14)}%)`;
      }
      return isOpen || busy || lean.on > 0.004;
    };

    const tick = (time: number) => {
      raf = 0;
      const dt = clamp((time - last) / 1000, 0.001, 0.05);
      last = time;
      if (frame(dt)) raf = requestAnimationFrame(tick);
      else root.removeAttribute("data-live");
    };
    const wake = () => {
      if (raf || !onScreen || document.hidden) return;
      root.setAttribute("data-live", "");
      last = performance.now();
      raf = requestAnimationFrame(tick);
    };
    const sleep = () => {
      cancelAnimationFrame(raf);
      raf = 0;
    };

    const layout = () => {
      const w = root.clientWidth;
      const h = root.clientHeight;
      if (!w || !h) return;
      plan = planOrbit(w, h, ring);
      root.style.setProperty("--isg-w", `${f2(plan.size / ASPECT)}px`);
      root.style.setProperty("--isg-h", `${f2(plan.size)}px`);
      root.setAttribute("data-ready", "");
      frame(0);
      wake();
    };

    /* ---------- Hand ---------- */
    let drag: { id: number; x: number; y: number; moved: boolean; polar: boolean; u: number; t: number } | null = null;
    let justDragged = false;
    const local = (e: { clientX: number; clientY: number }) => {
      const r = root.getBoundingClientRect();
      // The preview on a page may be scaled; r.width is what the eye sees.
      const k = r.width / (root.clientWidth || 1) || 1;
      return { x: (e.clientX - r.left - r.width / 2) / k, y: (e.clientY - r.top - r.height / 2) / k - plan.lift };
    };

    const io = new IntersectionObserver(([entry]) => {
      onScreen = entry.isIntersecting;
      if (onScreen) wake();
      else sleep();
    });
    const onHidden = () => (document.hidden ? sleep() : wake());
    const onReduce = () => {
      frame(0);
      wake();
    };
    const ro = new ResizeObserver(layout);

    engine.current = {
      setOpen(next) {
        if (next === isOpen) return;
        isOpen = next;
        hovered = -1;
        if (!next) drag = null;
        for (let i = 0; i < n; i++) send(i, next ? OPEN_MS : CLOSE_MS, next ? Math.max(0, place[i]) * OPEN_STAGGER : 0, next ? EASE : EASE_CLOSE);
        if (reduce.matches) frame(0);
        wake();
      },
      pick(index) {
        if (index === mid || !cards[index]) return;
        const old = mid;
        send(index, isOpen ? SWAP_MS : CLOSE_MS, 0, EASE);
        send(old, isOpen ? SWAP_MS : CLOSE_MS, 0, EASE, isOpen);
        place[old] = place[index];
        place[index] = -1;
        mid = index;
        hovered = -1;
        if (reduce.matches) frame(0);
        wake();
      },
      nudge(places) {
        pending += places / ring;
        wake();
      },
      down(e) {
        justDragged = false;
        if (!isOpen || drag || (e.pointerType === "mouse" && e.button !== 0)) return;
        const p = local(e);
        const onMiddle = Math.abs(p.x) < plan.size / ASPECT / 2 && Math.abs(p.y) < plan.size / 2;
        drag = { id: e.pointerId, x: p.x, y: p.y, moved: false, polar: !onMiddle, u: plan.toward(p.x, p.y), t: e.timeStamp };
      },
      move(e) {
        const p = local(e);
        if (e.pointerType !== "touch") {
          pointer.x = p.x;
          pointer.y = p.y;
          pointer.in = true;
          const over = (e.target as Element).closest?.(".isg-card");
          hovered = drag?.moved || !over ? -1 : cards.indexOf(over as HTMLElement);
        }
        if (!drag || drag.id !== e.pointerId) return;
        if (!drag.moved) {
          if (Math.hypot(p.x - drag.x, p.y - drag.y) < DRAG_START) return;
          drag.moved = true;
          drag.x = p.x;
          drag.u = plan.toward(p.x, p.y);
          drag.t = e.timeStamp;
          velocity = 0;
          pending = 0;
          hovered = -1;
          root.setAttribute("data-drag", "");
          try {
            root.setPointerCapture(e.pointerId);
          } catch {}
          return;
        }
        // Grab the orbit anywhere and it turns with the hand. On the middle picture, sideways moves the front ones.
        let step: number;
        if (drag.polar) {
          const u = plan.toward(p.x, p.y);
          step = wrap(u - drag.u + 0.5) - 0.5;
          drag.u = u;
        } else step = -(p.x - drag.x) / (plan.around * 0.8);
        drag.x = p.x;
        step = clamp(step, -0.08, 0.08);
        phase = wrap(phase + step);
        const dt = Math.max(1, e.timeStamp - drag.t) / 1000;
        drag.t = e.timeStamp;
        velocity = lerp(velocity, clamp(step / dt, -THROW_MAX, THROW_MAX), 0.35);
        wake();
      },
      up(e) {
        if (!drag || drag.id !== e.pointerId) return;
        if (drag.moved) {
          justDragged = true;
          if (e.timeStamp - drag.t > 90) velocity = 0; // held still before letting go: no throw
          else if (Math.abs(velocity) > 0.02) way = Math.sign(velocity);
        }
        drag = null;
        root.removeAttribute("data-drag");
      },
      leave() {
        pointer.in = false;
        hovered = -1;
      },
      dragged() {
        const was = justDragged;
        justDragged = false;
        return was;
      },
    };

    layout();
    for (let i = 0; i < n; i++) from[i] = { ...now[i] };
    ro.observe(root);
    io.observe(root);
    document.addEventListener("visibilitychange", onHidden);
    reduce.addEventListener("change", onReduce);
    return () => {
      sleep();
      engine.current = null;
      ro.disconnect();
      io.disconnect();
      document.removeEventListener("visibilitychange", onHidden);
      reduce.removeEventListener("change", onReduce);
      cleanups.forEach((f) => f());
    };
  }, [srcKey]);

  useEffect(() => engine.current?.setOpen(open), [open]);
  useEffect(() => engine.current?.pick(shown), [shown]);
  useEffect(() => {
    if (active !== undefined) setMiddle(safe(active));
    // eslint-disable-next-line react-hooks/exhaustive-deps -- only when the page asks for another picture
  }, [active, count]);
  useEffect(() => () => clearTimeout(leaveTimer.current), []);

  // On a touch screen a tap outside puts the pictures back in their pile.
  useEffect(() => {
    if (!wanted) return;
    const outside = (e: PointerEvent) => {
      if (!rootRef.current?.contains(e.target as Node)) setWanted(false);
    };
    document.addEventListener("pointerdown", outside);
    return () => document.removeEventListener("pointerdown", outside);
  }, [wanted]);

  const focusedInside = () => {
    const el = document.activeElement;
    return !!el && !!rootRef.current?.contains(el) && el.matches(":focus-visible");
  };

  const onPointerMove = (e: ReactPointerEvent) => {
    if (e.pointerType !== "touch") {
      clearTimeout(leaveTimer.current);
      if (!wanted && (e.target as Element).closest?.(".isg-card")) setWanted(true);
    }
    engine.current?.move(e);
  };
  const onPointerLeave = (e: ReactPointerEvent) => {
    engine.current?.leave();
    if (e.pointerType === "touch") return;
    clearTimeout(leaveTimer.current);
    leaveTimer.current = setTimeout(() => {
      if (!focusedInside()) setWanted(false);
    }, LEAVE_MS);
  };
  const onCard = (e: ReactMouseEvent, i: number) => {
    if (engine.current?.dragged() && e.detail) return; // e.detail is 0 for the keyboard
    if (!open) return setWanted(true);
    if (i !== shown) {
      setMiddle(i);
      onChange?.(i);
    } else if (touch.current || e.detail === 0) setWanted(false); // a tap or Enter on the middle one closes
  };
  const onKeyDown = (e: ReactKeyboardEvent) => {
    if (e.key === "Escape" && open) {
      setWanted(false);
      rootRef.current?.querySelector<HTMLElement>("[aria-current]")?.focus();
    } else if (open && (e.key === "ArrowRight" || e.key === "ArrowLeft")) {
      e.preventDefault();
      engine.current?.nudge(e.key === "ArrowRight" ? 1 : -1);
    }
  };
  const onFocus = (e: ReactFocusEvent) => {
    if ((e.target as Element).matches(":focus-visible") && !e.currentTarget.contains(e.relatedTarget as Node | null)) setWanted(true);
  };
  const onBlur = (e: ReactFocusEvent) => {
    if (!e.currentTarget.contains(e.relatedTarget as Node | null) && !e.currentTarget.matches(":hover")) setWanted(false);
  };

  return (
    <div
      ref={rootRef}
      role="group"
      aria-label={ariaLabel}
      className={`isg-root${className ? ` ${className}` : ""}`}
      data-open={open ? "" : undefined}
      style={{ height, ["--isg-r" as string]: `${Number.isFinite(radius) ? Math.max(0, radius) : 16}px`, ...style }}
      onPointerDown={(e) => {
        touch.current = e.pointerType === "touch";
        engine.current?.down(e);
      }}
      onPointerMove={onPointerMove}
      onPointerUp={(e) => engine.current?.up(e)}
      onPointerCancel={(e) => engine.current?.up(e)}
      onPointerLeave={onPointerLeave}
      onKeyDown={onKeyDown}
      onFocus={onFocus}
      onBlur={onBlur}
    >
      <style>{CSS}</style>
      {images.map((image, i) => (
        <button
          key={`${i}-${image.src}`}
          type="button"
          className="isg-card"
          aria-current={i === shown ? "true" : undefined}
          aria-expanded={i === shown ? open : undefined}
          aria-hidden={!open && i !== shown ? true : undefined}
          tabIndex={open || i === shown ? 0 : -1}
          onClick={(e) => onCard(e, i)}
        >
          <span className="isg-shadow" />
          <span className="isg-face">
            {/* eslint-disable-next-line @next/next/no-img-element -- plain img, so it works in any React project */}
            <img src={image.src} alt={image.alt} draggable={false} decoding="async" />
            <span className="isg-fade" />
            <span className="isg-shine" />
          </span>
        </button>
      ))}
    </div>
  );
}

export default SatelliteGallery;
