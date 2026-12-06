"use client";

/**
 * Pricing: a two option toggle (an ink thumb glides under the picked option) and three plan
 * cards. Switching rolls each price to its new value with Settle counter (props only).
 */

import { useLayoutEffect, useRef, useState, type CSSProperties } from "react";
import { Coins01Icon, CheckmarkCircle02Icon } from "./icons";
import { SettleCounter } from "@/items/settle-counter/settle-counter";
import { Btn, Intro, Section, jump } from "./parts";
import { Reveal } from "./reveal";

type Mode = "project" | "ongoing";

/* PLACEHOLDER prices: replace with your own. */
const PLANS = [
  {
    name: "Sprint",
    price: { project: "$18k", ongoing: "$15k" },
    period: "per 2 weeks",
    line: "A fast audit or prototype to prove the idea.",
    items: ["Discovery workshop", "Clickable prototype", "Technical audit", "Clear next steps", "Weekly demos"],
    cta: "Book a call",
    primary: false,
  },
  {
    name: "Build",
    price: { project: "$48k", ongoing: "$41k" },
    period: "per month",
    line: "A senior team that designs and ships your product.",
    items: ["Dedicated product team", "Design and engineering", "Weekly releases", "Security reviews", "Launch support"],
    cta: "Start a project",
    primary: true,
  },
  {
    name: "Partner",
    price: null,
    period: "",
    line: "Long term product partner for large companies.",
    items: ["Several teams in parallel", "Design system care", "Uptime and performance", "Priority support", "Quarterly roadmaps"],
    cta: "Talk to us",
    primary: false,
  },
];

const OPTIONS: { id: Mode; label: string }[] = [
  { id: "project", label: "One project" },
  { id: "ongoing", label: "Ongoing" },
];

export function Pricing() {
  const [mode, setMode] = useState<Mode>("project");
  const track = useRef<HTMLDivElement>(null);
  const btns = useRef<(HTMLButtonElement | null)[]>([]);
  const [thumb, setThumb] = useState<{ x: number; w: number } | null>(null);

  // The thumb sits under the picked option, measured from the real buttons, kept fresh on resize.
  useLayoutEffect(() => {
    const t = track.current;
    if (!t) return;
    const measure = () => {
      const b = btns.current[OPTIONS.findIndex((o) => o.id === mode)];
      if (b) setThumb({ x: b.offsetLeft, w: b.offsetWidth });
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(t);
    return () => ro.disconnect();
  }, [mode]);

  return (
    <Section id="pricing" className="nf-pricing" label="nf-pricing-h">
      <Intro id="nf-pricing-h" badge="Pricing" icon={<Coins01Icon size={14} />} title="Simple ways to work together." lead="Start with a sprint. Stay as long as it's useful." />
      <Reveal className="nf-toggle-wrap">
        <div ref={track} className="nf-toggle nf-fade" role="group" aria-label="Billing" style={{ "--d": "400ms" } as CSSProperties}>
          <span className="nf-toggle-thumb" aria-hidden="true" data-ready={thumb ? "" : undefined} style={thumb ? ({ transform: `translateX(${thumb.x}px)`, width: thumb.w } as CSSProperties) : undefined} />
          {OPTIONS.map((o, i) => (
            <button
              key={o.id}
              ref={(el) => {
                btns.current[i] = el;
              }}
              type="button"
              className="nf-toggle-opt"
              aria-pressed={mode === o.id}
              data-on={mode === o.id ? "" : undefined}
              onClick={() => setMode(o.id)}
            >
              {o.label}
              {o.id === "ongoing" ? <span className="nf-toggle-save">−15%</span> : null}
            </button>
          ))}
        </div>
      </Reveal>
      <Reveal as="ul" className="nf-plans">
        {PLANS.map((p, i) => (
          <li key={p.name} className="nf-dbl nf-plan nf-card-rise" data-primary={p.primary ? "" : undefined} style={{ "--d": `${i * 90}ms` } as CSSProperties}>
            <div className="nf-dbl-in nf-plan-in">
              <div className="nf-plan-head">
                <h3 className="nf-h3">{p.name}</h3>
                {p.primary ? <span className="nf-plan-chip">Most chosen</span> : null}
              </div>
              <p className="nf-plan-price">
                {p.price ? (
                  <>
                    <SettleCounter value={p.price[mode]} className="nf-stat" aria-label={`${p.price[mode]} ${p.period}`} />
                    <span className="nf-small nf-plan-period" aria-hidden="true">
                      {p.period}
                    </span>
                  </>
                ) : (
                  <span className="nf-stat">Custom</span>
                )}
              </p>
              <p className="nf-body nf-plan-line">{p.line}</p>
              <hr className="nf-plan-rule" />
              <p className="nf-mono nf-plan-inc">Includes</p>
              <ul className="nf-plan-list">
                {p.items.map((it) => (
                  <li key={it}>
                    <CheckmarkCircle02Icon size={16} className="nf-plan-check" aria-hidden="true" />
                    {it}
                  </li>
                ))}
              </ul>
              <Btn href="#contact" variant={p.primary ? "primary" : "secondary"} full className="nf-plan-btn" onClick={(e) => jump(e, "#contact")}>
                {p.cta}
              </Btn>
            </div>
          </li>
        ))}
      </Reveal>
    </Section>
  );
}
