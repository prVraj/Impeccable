"use client";

/** Shared pieces of the landing page: sections, intros, cells, the badge and the two button styles. */

import type { CSSProperties, ReactNode } from "react";
import { DotBoardButton } from "@/items/dot-board-button/dot-board-button";
import { ArrowRight01Icon } from "@/components/site/hugeicons";
import Link from "@/components/site/link";
import { LineRise, Letters, Reveal, TypeOn, type BadgePart } from "./reveal";

/** A full-width section that ends with a full-width hairline and a square on each rail. */
export function Section({ id, className, children, label }: { id?: string; className?: string; children: ReactNode; label?: string }) {
  return (
    <section id={id} className={className ? `lp-sec ${className}` : "lp-sec"} aria-labelledby={label}>
      {children}
      <i className="lp-railx" aria-hidden="true" />
    </section>
  );
}

/** The grid under an intro, inside the frame. No divider: it belongs to the same section as the intro. */
export function Band({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <div className={className ? `lp-band ${className}` : "lp-band"}>
      <div className="lp-frame">{children}</div>
    </div>
  );
}

/** One grid cell with its hairlines and the four crossing squares. */
export function Cell({ as: As = "div", className, children, style, ...rest }: { as?: "div" | "li" | "article"; className?: string; children?: ReactNode; style?: CSSProperties } & Record<string, unknown>) {
  return (
    <As className={className ? `lp-cell ${className}` : "lp-cell"} style={style} {...rest}>
      <i className="lp-x" aria-hidden="true" />
      {children}
    </As>
  );
}

/** The square badge: the Ember flame in the CTA ember, mono capitals, typed on when seen (user, 2026-12-07: the logo, not a dot). */
export function Badge({ text, start, now }: { text: string; start?: number; now?: boolean }) {
  return <TypeOn className="lp-badge lp-mono" parts={[{ text, mark: true }]} start={start} now={now} />;
}

/** A badge with two parts that links somewhere (the hero's "NEW  newest item"). `joined`: no divider between the parts, the second one muted. */
export function LinkBadge({ href, parts, start, now, joined }: { href: string; parts: BadgePart[]; start?: number; now?: boolean; joined?: boolean }) {
  return (
    <Link href={href} className="lp-badge-link" target="_blank" rel="noopener noreferrer">
      <TypeOn className={joined ? "lp-badge lp-badge-joined lp-mono" : "lp-badge lp-mono"} parts={parts} start={start} now={now} />
    </Link>
  );
}

export const Chevron = () => <ArrowRight01Icon size={14} className="lp-badge-chev" strokeWidth={1.5} />;

/**
 * Every section's intro: badge, H2 with the letter reveal, one support line. Fills about three
 * quarters of the screen on its own; the black around the words is the point.
 */
export function Intro({ badge, title, lead, id }: { badge: string; title: string; lead?: string; id: string }) {
  return (
    <Reveal className="lp-frame lp-intro">
      <Badge text={badge} />
      <Letters as="h2" id={id} text={title} className="lp-h2" start={120} />
      {lead ? <LineRise text={lead} className="lp-lead" start={400} /> : null}
    </Reveal>
  );
}

type CtaProps = { href: string; children: string; short?: string; /** Kept for readability: every Cta opens a new tab anyway. */ external?: boolean; sound?: boolean; quiet?: boolean; className?: string };

/**
 * The page's buttons are Dot Board buttons. Primary: lit in ember on the raised fill.
 * Secondary: quiet white on nothing. Labels are drawn in capitals by the button itself.
 * Every one opens its link in a new tab. The button is as wide as its label, so `short` gives a shorter label for phones under 480px.
 */
export function Cta({ href, children, short, sound = true, quiet, className }: CtaProps) {
  const one = (label: string, cls?: string) => (
    <DotBoardButton
      className={[className, cls].filter(Boolean).join(" ") || undefined}
      color={quiet ? "var(--lp-soft)" : "var(--lp-ember-400)"}
      background={quiet ? "transparent" : "var(--lp-raised)"}
      data-cta-sound={sound ? "" : undefined}
      aria-label={children}
      // Every button on this page opens its page in a new tab, so the template stays open behind it.
      onClick={() => window.open(href, "_blank", "noopener,noreferrer")}
    >
      {label}
    </DotBoardButton>
  );
  if (!short) return one(children);
  return (
    <>
      {one(children, "lp-cta-long")}
      {one(short, "lp-cta-short")}
    </>
  );
}

/** A quiet text link with a chevron. */
export function TextLink({ href, children }: { href: string; children: ReactNode }) {
  return (
    <Link href={href} className="lp-textlink lp-navtext" target="_blank" rel="noopener noreferrer">
      {children}
      <ArrowRight01Icon size={16} strokeWidth={1.5} className="lp-textlink-chev" />
    </Link>
  );
}
