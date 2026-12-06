"use client";

/**
 * The three small screens in the process cards. Each one tells one thing, loops calmly, rests
 * off screen and starts `delay` ms after its row is first seen (so the three start one after
 * another). Reduced motion: the finished frame.
 */

import { useEffect, useRef, type CSSProperties, type ReactNode } from "react";
import { CodeIcon } from "@/components/site/hugeicons";
import { Refresh01Icon, PenTool03Icon, Database01Icon, Shield01Icon, TestTube01Icon, Analytics01Icon } from "../icons";
import { NorthfoldMark } from "../logo";
import { usePlayer, type Player } from "./player";
import { SpinCheck } from "./bits";

/* ---------- 1. Discover: the brief ---------- */

const GOAL = "Give our 40,000 sales reps one place to track every deal";
const INSIGHTS = ["Reps use 6 tools today", "Most deals stall at step 3", "Managers need one weekly view"];

type BriefS = { typed: number; insight: number };

export function BriefUI({ delay = 0 }: { delay?: number }) {
  const root = useRef<HTMLDivElement>(null);
  const first = useRef(true);
  const script = async (p: Player<BriefS>) => {
    if (first.current) {
      first.current = false;
      await p.wait(delay);
    }
    p.set({ typed: 0, insight: 0 });
    await p.wait(500);
    for (let i = 1; i <= GOAL.length; i++) {
      p.set({ typed: i });
      await p.wait(34);
    }
    for (let k = 1; k <= 3; k++) {
      await p.wait(3000);
      p.set({ insight: k });
    }
    await p.wait(400);
  };
  const { state: s, live } = usePlayer(root, { initial: { typed: 0, insight: 0 }, final: { typed: GOAL.length, insight: 0 }, script });
  const done = s.typed >= GOAL.length;
  return (
    <div ref={root} className="nf-faux nf-brief nf-win" data-live={live ? "" : undefined}>
      <span className="nf-faux-label">Project brief</span>
      <p className="nf-brief-goal">
        <span>{GOAL.slice(0, s.typed)}</span>
        <span className="nf-brief-caret" data-done={done ? "" : undefined} />
        <span className="nf-brief-rest">{GOAL.slice(s.typed)}</span>
      </p>
      <div className="nf-brief-foot" data-snap={s.insight === 0 ? "" : undefined} style={{ "--n": s.insight } as CSSProperties}>
        <Refresh01Icon size={14} className="nf-brief-refresh" />
        <span className="nf-brief-new">New insight</span>
        <span className="nf-roller" aria-hidden="true">
          <span className="nf-roller-track">
            {[...INSIGHTS, INSIGHTS[0]].map((t, i) => (
              <span key={i} className="nf-roller-line" data-on={i === s.insight ? "" : undefined}>
                {t}
              </span>
            ))}
          </span>
        </span>
      </div>
    </div>
  );
}

/* ---------- 2. Design and build: the hub ---------- */

/* Tile spots in a 320 × 272 box (the center is 160, 136). */
const TILES: { x: number; y: number; icon: ReactNode }[] = [
  { x: 56, y: 58, icon: <PenTool03Icon size={16} /> },
  { x: 160, y: 34, icon: <CodeIcon size={16} /> },
  { x: 264, y: 58, icon: <Database01Icon size={16} /> },
  { x: 264, y: 214, icon: <Shield01Icon size={16} /> },
  { x: 160, y: 238, icon: <TestTube01Icon size={16} /> },
  { x: 56, y: 214, icon: <Analytics01Icon size={16} /> },
];
const CX = 160;
const CY = 136;

type HubS = { hit: number; lit: number };

export function HubUI({ delay = 0 }: { delay?: number }) {
  const root = useRef<HTMLDivElement>(null);
  const dot = useRef<SVGCircleElement>(null);
  const first = useRef(true);
  const script = async (p: Player<HubS>) => {
    if (first.current) {
      first.current = false;
      await p.wait(delay);
    }
    for (let i = 0; i < TILES.length; i++) {
      p.set({ hit: i, lit: -1 });
      await p.wait(900);
      p.set({ lit: i });
      await p.wait(700);
    }
  };
  const { state: s, live } = usePlayer(root, { initial: { hit: -1, lit: -1 }, final: { hit: -1, lit: 2 }, script });

  // A small light travels along the line from the tile into the center.
  useEffect(() => {
    const c = dot.current;
    if (s.hit < 0 || !c || typeof c.animate !== "function") return;
    const t = TILES[s.hit];
    const a = c.animate(
      [
        { transform: `translate(${t.x}px, ${t.y}px)`, opacity: 0 },
        { opacity: 1, offset: 0.2 },
        { opacity: 1, offset: 0.85 },
        { transform: `translate(${CX}px, ${CY}px)`, opacity: 0 },
      ],
      { duration: 900, easing: "cubic-bezier(0.45, 0, 0.1, 1)", fill: "both" },
    );
    return () => a.cancel();
  }, [s.hit]);

  return (
    <div ref={root} className="nf-faux nf-hub" data-live={live ? "" : undefined}>
      <svg className="nf-hub-lines" viewBox="0 0 320 272" preserveAspectRatio="xMidYMid meet" aria-hidden="true">
        {TILES.map((t, i) => (
          <line key={i} x1={t.x} y1={t.y} x2={CX} y2={CY} data-on={s.hit === i ? "" : undefined} />
        ))}
        <circle ref={dot} r="3.5" cx="0" cy="0" className="nf-hub-dot" style={{ opacity: 0 }} />
      </svg>
      <span className="nf-hub-center nf-win" style={{ left: `${(CX / 320) * 100}%`, top: `${(CY / 272) * 100}%` }}>
        <NorthfoldMark size={20} />
      </span>
      {TILES.map((t, i) => (
        <span
          key={i}
          className="nf-hub-tile nf-win"
          data-lit={s.lit === i ? "" : undefined}
          style={{ left: `${(t.x / 320) * 100}%`, top: `${(t.y / 272) * 100}%` }}
        >
          {t.icon}
        </span>
      ))}
    </div>
  );
}

/* ---------- 3. Launch and scale: the checklist ---------- */

const CHECKS = ["Load tested to 2M users", "Security review passed", "Docs handed over", "Team trained", "Live"];

type ListS = { shown: number; done: number; shipped: boolean; fade: boolean };

export function ChecklistUI({ delay = 0 }: { delay?: number }) {
  const root = useRef<HTMLDivElement>(null);
  const first = useRef(true);
  const script = async (p: Player<ListS>) => {
    if (first.current) {
      first.current = false;
      await p.wait(delay);
    }
    p.set({ shown: 1, done: 0, shipped: false, fade: false });
    for (let i = 1; i <= CHECKS.length; i++) {
      p.set({ shown: i });
      await p.wait(800);
      p.set({ done: i });
      await p.wait(320);
    }
    await p.wait(200);
    p.set({ shipped: true });
    await p.wait(2600);
    p.set({ fade: true });
    await p.wait(320);
    p.set({ shown: 0, done: 0, shipped: false });
    await p.wait(60);
    p.set({ fade: false });
    await p.wait(300);
  };
  const { state: s, live } = usePlayer(root, {
    initial: { shown: 0, done: 0, shipped: false, fade: false },
    final: { shown: CHECKS.length, done: CHECKS.length, shipped: true, fade: false },
    script,
  });
  return (
    <div ref={root} className="nf-faux nf-list nf-win" data-live={live ? "" : undefined}>
      <div className="nf-list-head">
        <span className="nf-faux-title">Launch checklist</span>
        <span className="nf-list-shipped" data-on={s.shipped ? "" : undefined}>
          Shipped
        </span>
      </div>
      <ul className="nf-list-rows" data-fade={s.fade ? "" : undefined}>
        {CHECKS.map((c, i) => (
          <li key={c} className="nf-list-row" data-on={s.shown > i ? "" : undefined}>
            <SpinCheck done={s.done > i} size={14} />
            <span>{c}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}
