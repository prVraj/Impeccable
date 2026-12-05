"use client";

import { useRef, type CSSProperties, type ComponentType } from "react";
import { SettleCounter } from "@/items/settle-counter/settle-counter";
import { CodeIcon, Copy01Icon, PackageIcon, UserGroupIcon } from "@/components/site/hugeicons";
import { Badge, Cell } from "./parts";
import { Reveal, WordScroll, useInView } from "./reveal";

type Stat = { value: number | string; from: number | string; label: string; Icon: ComponentType<{ size?: number; className?: string }> };

/** One number: starts at `from` and settles to its value the first time it is seen. */
function Num({ value, from, label, Icon, i }: Stat & { i: number }) {
  const ref = useRef<HTMLDivElement>(null);
  const seen = useInView(ref);
  return (
    <Cell className="lp-stat-cell" data-in={seen ? "" : undefined} style={{ "--d": `${i * 80}ms` } as CSSProperties}>
      <div ref={ref} className="lp-stat-top lp-rise">
        <SettleCounter className="lp-stat" value={seen ? value : from} aria-label={label} />
        <Icon size={16} className="lp-stat-icon" />
      </div>
      <p className="lp-body lp-rise" style={{ "--d": `${i * 80 + 120}ms` } as CSSProperties}>
        {label}
      </p>
    </Cell>
  );
}

export function Statement({ count }: { count: number }) {
  const stats: Stat[] = [
    { value: count, from: 0, label: "Components and counting", Icon: PackageIcon },
    { value: 2, from: 0, label: "Prompts with every item", Icon: Copy01Icon },
    { value: "100k+", from: "0k+", label: "Humans using Ember", Icon: UserGroupIcon },
    { value: 0, from: 0, label: "Animation packages inside items", Icon: CodeIcon },
  ];
  return (
    <section className="lp-sec lp-statement-sec" aria-label="Why Ember">
      <Reveal className="lp-frame lp-intro lp-statement-intro">
        <Badge text="Why Ember" />
        <WordScroll
          className="lp-statement lp-statement-text"
          lead="AI can write a button in seconds. It still can't make it feel right."
          rest="Ember gives your agent motion with taste, one prompt at a time."
        />
      </Reveal>
      <div className="lp-band">
        <i className="lp-railx" aria-hidden="true" />
        <div className="lp-frame">
          <div className="lp-grid lp-stats">
            {stats.map((s, i) => (
              <Num key={s.label} {...s} i={i} />
            ))}
          </div>
        </div>
      </div>
      <i className="lp-railx" aria-hidden="true" />
    </section>
  );
}
