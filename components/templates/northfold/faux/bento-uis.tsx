"use client";

/** The four visuals in the capabilities bento. All our own drawing; no real logos or product names. */

import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { SmartPhone01Icon, ComputerIcon, DashboardSquare01Icon } from "@/components/site/hugeicons";
import { Globe02Icon, SmartPhone02Icon, Settings02Icon, ApiIcon, File02Icon } from "../icons";
import { NorthfoldMark } from "../logo";
import { useLive } from "../reveal";
import { usePlayer, type Player } from "./player";
import { Check, DotLoader } from "./bits";

/* ---------- 1. Every platform: two rows of chips drifting opposite ways ---------- */

const TINT = { sage: "#5f8f6b", lilac: "#7d6bb0", sky: "#4f86b5", peach: "#c07a45", moss: "#4e7a5b" };
const CHIPS: { label: string; icon: ReactNode; c: string }[] = [
  { label: "Web app", icon: <Globe02Icon size={14} />, c: TINT.sky },
  { label: "iOS", icon: <SmartPhone01Icon size={14} />, c: TINT.lilac },
  { label: "Android", icon: <SmartPhone02Icon size={14} />, c: TINT.sage },
  { label: "Desktop", icon: <ComputerIcon size={14} />, c: TINT.peach },
  { label: "Admin", icon: <Settings02Icon size={14} />, c: TINT.moss },
  { label: "API", icon: <ApiIcon size={14} />, c: TINT.sky },
  { label: "Dashboards", icon: <DashboardSquare01Icon size={14} />, c: TINT.lilac },
  { label: "Docs", icon: <File02Icon size={14} />, c: TINT.peach },
];

export function PlatformsUI() {
  const root = useRef<HTMLDivElement>(null);
  const live = useLive(root);
  const row = (items: typeof CHIPS, k: string) => (
    <div className="nf-marq-row" data-dir={k}>
      <div className="nf-marq-track">
        {[0, 1].map((copy) => (
          <div key={copy} className="nf-marq-set" aria-hidden={copy === 1 ? true : undefined}>
            {items.map((c) => (
              <span key={c.label} className="nf-marq-chip">
                <span style={{ color: c.c, display: "inline-flex" }}>{c.icon}</span>
                {c.label}
              </span>
            ))}
          </div>
        ))}
      </div>
    </div>
  );
  return (
    <div ref={root} className="nf-faux nf-marq" data-live={live ? "" : undefined}>
      {row(CHIPS.slice(0, 4).concat(CHIPS.slice(4, 6)), "left")}
      {row(CHIPS.slice(4).concat(CHIPS.slice(0, 2)), "right")}
    </div>
  );
}

/* ---------- 2. Design systems that last: three dot layers ---------- */

const N = 9; // dots per side of a layer
function Layer({ y, color, k }: { y: number; color: string; k: number }) {
  // An isometric diamond: dot (i, j) sits at x = (i - j) * 12, y = (i + j) * 6.
  const rows: ReactNode[] = [];
  for (let s = 0; s <= 2 * (N - 1); s++) {
    const dots: ReactNode[] = [];
    for (let i = 0; i < N; i++) {
      const j = s - i;
      if (j < 0 || j >= N) continue;
      dots.push(<circle key={i} cx={(i - j) * 12} cy={s * 6} r={2.1} />);
    }
    rows.push(
      <g key={s} className="nf-layer-row" style={{ "--r": s + k * 4 } as CSSProperties}>
        {dots}
      </g>,
    );
  }
  return (
    <g className="nf-layer-float" data-k={k}>
      <g transform={`translate(160 ${y})`} fill={color}>
        {rows}
      </g>
    </g>
  );
}

export function LayersUI() {
  const root = useRef<HTMLDivElement>(null);
  const live = useLive(root);
  return (
    <div ref={root} className="nf-faux nf-layers" data-live={live ? "" : undefined}>
      <svg viewBox="0 0 320 260" aria-hidden="true">
        <Layer y={150} color="#c9dcee" k={2} />
        <Layer y={100} color="#7fa9cf" k={1} />
        <Layer y={50} color="var(--nf-moss-500)" k={0} />
      </svg>
    </div>
  );
}

/* ---------- 3. Teams in parallel ---------- */

const TEAMS = ["Research", "Design", "Frontend", "Backend", "QA"];
const XS = [11.25, 30.6, 50, 69.4, 88.75]; // pill centers, % of the card's width

type Line = { d: string };

/**
 * The lines are measured from the real icon and pills (so they always meet them, at any width) and
 * drawn in a box the same size as the card, so a dash's length is the same on every line. Each dash
 * starts under the icon, travels the whole line and slides behind its pill, which then rings.
 */
export function ParallelUI() {
  const root = useRef<HTMLDivElement>(null);
  const node = useRef<HTMLSpanElement>(null);
  const pills = useRef<(HTMLSpanElement | null)[]>([]);
  const live = useLive(root);
  const [box, setBox] = useState<{ w: number; h: number; lines: Line[] } | null>(null);

  useEffect(() => {
    const el = root.current;
    if (!el) return;
    // Layout offsets, not screen boxes, so an entrance still moving or scaling the card can't skew
    // the lines. Icon and pills are centered on their point with a -50% translate, so their offset
    // is their center.
    const measure = () => {
      const w = el.clientWidth;
      const h = el.clientHeight;
      const n = node.current;
      if (!n || !w) return;
      const sx = n.offsetLeft;
      const sy = n.offsetTop;
      const lines = pills.current.map((pill) => {
        if (!pill) return { d: "" };
        const ex = pill.offsetLeft;
        const ey = pill.offsetTop;
        const k = ey - sy;
        return { d: `M${sx.toFixed(1)} ${sy.toFixed(1)} C${sx.toFixed(1)} ${(sy + k * 0.62).toFixed(1)} ${ex.toFixed(1)} ${(sy + k * 0.4).toFixed(1)} ${ex.toFixed(1)} ${ey.toFixed(1)}` };
      });
      setBox({ w, h, lines });
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  return (
    <div ref={root} className="nf-faux nf-par" data-live={live ? "" : undefined}>
      {box ? (
        <svg className="nf-par-lines" width={box.w} height={box.h} viewBox={`0 0 ${box.w} ${box.h}`} aria-hidden="true">
          {box.lines.map((l, i) =>
            l.d ? (
              <g key={i} style={{ "--i": i } as CSSProperties}>
                <path d={l.d} className="nf-par-line" />
                <path d={l.d} className="nf-par-run" pathLength={1} />
              </g>
            ) : null,
          )}
        </svg>
      ) : null}
      <span ref={node} className="nf-par-node nf-win">
        <NorthfoldMark size={16} />
      </span>
      <div className="nf-par-pills">
        {TEAMS.map((t, i) => (
          <span
            key={t}
            ref={(e) => {
              pills.current[i] = e;
            }}
            className="nf-par-pill nf-win"
            data-odd={i % 2 ? "" : undefined}
            style={{ "--i": i, "--x": `${XS[i]}%` } as CSSProperties}
          >
            {t}
          </span>
        ))}
      </div>
    </div>
  );
}

/* ---------- 4. The right stack for the job ---------- */

const ROUTES = ["Fast to ship", "Built to scale", "Locked down"];
type StackS = { hl: number; ok: boolean; fade: boolean };

export function StackUI() {
  const root = useRef<HTMLDivElement>(null);
  const script = async (p: Player<StackS>) => {
    p.set({ hl: 0, ok: false, fade: false });
    await p.wait(1000);
    p.set({ hl: 1 });
    await p.wait(700);
    p.set({ hl: 2 });
    await p.wait(700);
    p.set({ hl: 1 });
    await p.wait(700);
    p.set({ ok: true });
    await p.wait(2800);
    p.set({ fade: true });
    await p.wait(260);
    p.set({ hl: 0, ok: false });
    await p.wait(60);
  };
  const { state: s, live } = usePlayer(root, { initial: { hl: 0, ok: false, fade: false }, final: { hl: 1, ok: true, fade: false }, script });
  return (
    <div ref={root} className="nf-faux nf-stack" data-live={live ? "" : undefined}>
      <span className="nf-stack-plan nf-win">
        <DotLoader />
        Planning a 2M user launch
      </span>
      <span className="nf-stack-label">Choosing an approach</span>
      <div className="nf-stack-rows" data-fade={s.fade ? "" : undefined}>
        <span className="nf-stack-hl nf-win" style={{ transform: `translateY(${s.hl * 100}%)` }} />
        {ROUTES.map((r, i) => (
          <span key={r} className="nf-stack-row" data-on={s.hl === i ? "" : undefined}>
            {r}
            {i === 1 ? <Check on={s.ok} size={14} /> : null}
          </span>
        ))}
      </div>
    </div>
  );
}
