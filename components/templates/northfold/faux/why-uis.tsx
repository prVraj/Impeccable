"use client";

/**
 * The four small screens in the "Why us" cards. Each starts when its card is the active one
 * (`active`), rests when it is covered or off screen, and loops calmly. Reduced motion: the
 * finished frame. Resets never rewind data in view: the content fades out, resets, fades back.
 */

import { useLayoutEffect, useRef, useState, type CSSProperties } from "react";
import { ArrowDown01Icon } from "@/components/site/hugeicons";
import { SettleCounter } from "@/items/settle-counter/settle-counter";
import { usePlayer, type Player } from "./player";
import { Check, DotLoader, Initials, SpinCheck } from "./bits";

/* ---------- 1. Weekly demos ---------- */

const BARS = [
  { label: "Design", to: 100 },
  { label: "Frontend", to: 92 },
  { label: "Backend", to: 85 },
];
type DemoS = { fill: boolean; chip: boolean; fade: boolean };

export function DemoUI({ active = true }: { active?: boolean }) {
  const root = useRef<HTMLDivElement>(null);
  const script = async (p: Player<DemoS>) => {
    p.set({ fill: false, chip: false, fade: false });
    await p.wait(500);
    p.set({ fill: true });
    await p.wait(1700);
    p.set({ chip: true });
    await p.wait(3200);
    p.set({ fade: true });
    await p.wait(300);
    p.set({ fill: false, chip: false });
    await p.wait(80);
  };
  const { state: s, live } = usePlayer(root, { initial: { fill: false, chip: false, fade: false }, final: { fill: true, chip: true, fade: false }, script, gate: active });
  return (
    <div ref={root} className="nf-faux nf-demo nf-win" data-live={live ? "" : undefined}>
      <div className="nf-demo-head">
        <span className="nf-faux-title">Friday demo · Billing platform</span>
      </div>
      <ul className="nf-demo-bars" data-fade={s.fade ? "" : undefined}>
        {BARS.map((b, i) => (
          <li key={b.label} className="nf-demo-bar">
            <span className="nf-demo-label">{b.label}</span>
            <span className="nf-demo-pct">
              <SettleCounter value={s.fill ? b.to : 0} />%
            </span>
            <span className="nf-demo-track">
              <span className="nf-demo-fill" data-on={s.fill ? "" : undefined} style={{ "--to": b.to / 100, "--i": i } as CSSProperties} />
            </span>
          </li>
        ))}
      </ul>
      <span className="nf-demo-chip" data-on={s.chip && !s.fade ? "" : undefined}>
        <i aria-hidden="true" />
        Live preview
      </span>
    </div>
  );
}

/* ---------- 2. Built on your stack ---------- */

const ENDS = ["Single sign on", "Data warehouse", "CRM"];
type ConnS = { drawn: number; fade: boolean };

export function ConnectUI({ active = true }: { active?: boolean }) {
  const root = useRef<HTMLDivElement>(null);
  const script = async (p: Player<ConnS>) => {
    p.set({ drawn: 0, fade: false });
    await p.wait(900);
    for (let i = 1; i <= 3; i++) {
      p.set({ drawn: i });
      await p.wait(150);
    }
    await p.wait(4200);
    p.set({ fade: true });
    await p.wait(300);
    p.set({ drawn: 0 });
    await p.wait(80);
  };
  const { state: s, live } = usePlayer(root, { initial: { drawn: 0, fade: false }, final: { drawn: 3, fade: false }, script, gate: active });
  return (
    <div ref={root} className="nf-faux nf-conn" data-live={live ? "" : undefined} data-fade={s.fade ? "" : undefined}>
      <span className="nf-conn-pill nf-win">
        <DotLoader />
        Connecting
      </span>
      <svg className="nf-conn-lines" viewBox="0 0 300 120" preserveAspectRatio="none" aria-hidden="true">
        {["M150 0 C150 64 50 52 50 120", "M150 0 L150 120", "M150 0 C150 64 250 52 250 120"].map((d, i) => (
          <path key={i} d={d} pathLength={1} data-on={s.drawn > i ? "" : undefined} style={{ "--i": i } as CSSProperties} vectorEffect="non-scaling-stroke" />
        ))}
      </svg>
      <div className="nf-conn-ends">
        {ENDS.map((e, i) => (
          <span key={e} className="nf-conn-end nf-win" data-on={s.drawn > i ? "" : undefined} style={{ "--i": i } as CSSProperties}>
            {e}
          </span>
        ))}
      </div>
    </div>
  );
}

/* ---------- 3. Security from day one ---------- */

const CHECKS = ["Access reviewed", "Data encrypted at rest", "Pen test passed", "Audit log on", "Backups verified"];

export function SecurityUI({ active = true }: { active?: boolean }) {
  const root = useRef<HTMLDivElement>(null);
  const script = async (p: Player<{ t: number }>) => {
    await p.wait(10000);
  };
  const { live } = usePlayer(root, { initial: { t: 0 }, final: { t: 0 }, script, gate: active });
  return (
    <div ref={root} className="nf-faux nf-sec-ui" data-live={live ? "" : undefined}>
      <span className="nf-sec-pill nf-win">
        <SpinCheck done={false} size={14} />
        Running security checks
      </span>
      <div className="nf-sec-card nf-win">
        <ul className="nf-sec-scroll">
          {[...CHECKS, ...CHECKS].map((c, i) => (
            <li key={i} className="nf-sec-row">
              <Check size={14} />
              <span>{c}</span>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}

/* ---------- 4. You own everything ---------- */

const PEOPLE = [
  { name: "Arjun Rao", mail: "arjun@verdano.example" },
  { name: "Maya Lindqvist", mail: "maya@halvorsen.example" },
  { name: "Lena Hart", mail: "lena@oakridge.example" },
];
const OPTIONS = ["Can view", "Can edit", "Owner"];
type ShareS = { at: "rest" | "drop" | "owner"; press: boolean; open: boolean; owner: boolean; fade: boolean };

export function HandoverUI({ active = true }: { active?: boolean }) {
  const root = useRef<HTMLDivElement>(null);
  const drop = useRef<HTMLSpanElement>(null);
  const ownerRef = useRef<HTMLSpanElement>(null);
  const [spots, setSpots] = useState({ rest: { x: 0, y: 0 }, drop: { x: 0, y: 0 }, owner: { x: 0, y: 0 } });

  // Where the cursor goes, measured from the real elements (never hard-coded), kept fresh on resize.
  useLayoutEffect(() => {
    const r = root.current;
    if (!r) return;
    const measure = () => {
      const box = r.getBoundingClientRect();
      const at = (el: Element | null, fx: number, fy: number) => {
        if (!el) return { x: 0, y: 0 };
        const b = el.getBoundingClientRect();
        return { x: b.left - box.left + b.width * fx, y: b.top - box.top + b.height * fy };
      };
      setSpots({
        rest: { x: box.width * 0.42, y: box.height * 0.92 },
        drop: at(drop.current, 0.55, 0.6),
        owner: at(ownerRef.current, 0.45, 0.6),
      });
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(r);
    return () => ro.disconnect();
  }, []);

  const script = async (p: Player<ShareS>) => {
    p.set({ at: "rest", press: false, open: false, owner: false, fade: false });
    await p.wait(900);
    p.set({ at: "drop" });
    await p.wait(1100);
    p.set({ press: true });
    await p.wait(140);
    p.set({ press: false, open: true });
    await p.wait(800);
    p.set({ at: "owner" });
    await p.wait(800);
    p.set({ press: true });
    await p.wait(140);
    p.set({ press: false, open: false, owner: true });
    await p.wait(600);
    p.set({ at: "rest" });
    await p.wait(2600);
    p.set({ fade: true });
    await p.wait(300);
    p.set({ owner: false, at: "rest" });
    await p.wait(80);
  };
  const { state: s, live, reduced } = usePlayer(root, {
    initial: { at: "rest", press: false, open: false, owner: false, fade: false },
    final: { at: "rest", press: false, open: false, owner: true, fade: false },
    script,
    gate: active,
  });
  const c = spots[s.at];

  return (
    <div ref={root} className="nf-faux nf-share nf-win" data-live={live ? "" : undefined}>
      <div className="nf-share-head">
        <span className="nf-faux-title">Handover · Billing platform</span>
        <span className="nf-share-files">1,284 files</span>
      </div>
      <ul className="nf-share-people" data-fade={s.fade ? "" : undefined}>
        {PEOPLE.map((p, i) => {
          const mine = i === 0;
          const value = mine && s.owner ? "Owner" : "Can view";
          return (
            <li key={p.name} className="nf-share-row">
              <Initials name={p.name} size={32} />
              <span className="nf-share-who">
                <span className="nf-share-name">{p.name}</span>
                <span className="nf-share-mail">{p.mail}</span>
              </span>
              <span ref={mine ? drop : undefined} className="nf-share-drop" data-open={mine && s.open ? "" : undefined}>
                <span className="nf-roll nf-share-val">
                  <span className="nf-roll-track" data-down={mine && s.owner ? "" : undefined}>
                    <span className="nf-roll-line">Can view</span>
                    <span className="nf-roll-line">Owner</span>
                  </span>
                </span>
                <span className="nf-sr">{value}</span>
                <ArrowDown01Icon size={12} />
              </span>
              {mine ? (
                <span className="nf-share-menu nf-win" data-open={s.open ? "" : undefined}>
                  {OPTIONS.map((o) => (
                    <span key={o} ref={o === "Owner" ? ownerRef : undefined} className="nf-share-opt" data-hover={s.open && s.at === "owner" && o === "Owner" ? "" : undefined}>
                      {o}
                    </span>
                  ))}
                </span>
              ) : null}
            </li>
          );
        })}
      </ul>
      {reduced ? null : (
        <span className="nf-cursor" data-press={s.press ? "" : undefined} style={{ transform: `translate(${c.x}px, ${c.y}px)` }} aria-hidden="true">
          <svg width="24" height="24" viewBox="0 0 32 32" fill="none">
            <g transform="translate(10 7)">
              <path d="m6.148 18.473 1.863-1.003 1.615-.839-2.568-4.816h4.332l-11.379-11.408v16.015l3.316-3.221z" fill="#fff" />
              <path d="m6.431 17 1.765-.941-2.775-5.202h3.604l-8.025-8.043v11.188l2.53-2.442z" fill="#000" />
            </g>
          </svg>
        </span>
      )}
    </div>
  );
}
