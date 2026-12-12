"use client";

/** Shared pieces of Northfold: section shell, badge, the section intro and the page's two buttons. */

import type { CSSProperties, MouseEvent, ReactNode } from "react";
import { smoothTo } from "./smooth-scroll";
import Link from "@/components/site/link";
import { ArrowRight02Icon } from "./icons";
import { Reveal, Words } from "./reveal";

/* Every "Book a call" (and the pricing plans' buttons) opens Vraj's booking page in a new tab, so a
   visitor can schedule a meeting (user, 2026-12-12). The footer's Contact opens an email instead.
   The email is Vraj's own (user rule, 2026-12-06): every template that shows a contact email uses it. */
export const EMAIL = "vrajsensei@gmail.com";
export const BOOK = "https://cal.com/vraj-sensei/talk-to-vraj?overlayCalendar=true";

/**
 * In-page links ("#process") glide to their section (instantly with reduced motion) without
 * adding the hash to the address, so a reload always opens at the top.
 */
export function jump(e: MouseEvent<HTMLElement>, href: string) {
  if (!href.startsWith("#") || e.metaKey || e.ctrlKey || e.shiftKey) return;
  const el = document.getElementById(href.slice(1));
  if (!el) return;
  e.preventDefault();
  // The page's own glide when smooth scrolling is on; otherwise the browser's (instant with reduced motion).
  const pad = parseFloat(getComputedStyle(document.documentElement).scrollPaddingTop) || 0;
  const margin = parseFloat(getComputedStyle(el).scrollMarginTop) || 0;
  if (!smoothTo(el.getBoundingClientRect().top + window.scrollY - pad - margin)) {
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    el.scrollIntoView({ behavior: still ? "auto" : "smooth", block: "start" });
  }
  // Keyboard users land on the section, not back at the top of the page.
  el.setAttribute("tabindex", "-1");
  el.focus({ preventScroll: true });
}

/** A section: centered frame, split from the next one by space only (no hairlines). */
export function Section({ id, className, children, label }: { id?: string; className?: string; children: ReactNode; label?: string }) {
  return (
    <section id={id} className={className ? `nf-sec ${className}` : "nf-sec"} aria-labelledby={label}>
      <div className="nf-frame">{children}</div>
    </section>
  );
}

/** The pill badge: a 14px icon in faint (or the hero's breathing moss dot) and a small label. */
/**
 * A pill label. `beam`: no icon, and a soft line of light glides along its bottom edge (the hero's).
 * `live`: a green "live" dot at the start, with a soft ring that keeps growing out of it and fading.
 */
export function Badge({ icon, beam, live, children, className, style }: { icon?: ReactNode; beam?: boolean; live?: boolean; children: ReactNode; className?: string; style?: CSSProperties }) {
  return (
    <span className={className ? `nf-badge ${className}` : "nf-badge"} style={style}>
      {beam ? (
        <span className="nf-badge-beam" aria-hidden="true">
          <i />
        </span>
      ) : (
        <span className="nf-badge-icon">{icon}</span>
      )}
      {live ? <span className="nf-badge-live" aria-hidden="true" /> : null}
      <span>{children}</span>
    </span>
  );
}

type IntroProps = {
  id: string;
  badge: string;
  icon: ReactNode;
  title: string;
  lead?: string;
  align?: "center" | "left";
  /** Something on the right of the title row (desktop), like a secondary button. */
  side?: ReactNode;
};

/** Every section's intro: badge, H2 with the word rise, one lead line. */
export function Intro({ id, badge, icon, title, lead, align = "center", side }: IntroProps) {
  return (
    <Reveal className="nf-intro" data-align={align}>
      <div className="nf-intro-row">
        <div className="nf-intro-text">
          <Badge icon={icon} className="nf-fade">
            {badge}
          </Badge>
          <Words as="h2" id={id} text={title} className="nf-h2" start={80} />
          {lead ? (
            <p className="nf-lead nf-fade" style={{ "--d": "280ms" } as CSSProperties}>
              {lead}
            </p>
          ) : null}
        </div>
        {side ? (
          <div className="nf-intro-side nf-fade" style={{ "--d": "360ms" } as CSSProperties}>
            {side}
          </div>
        ) : null}
      </div>
    </Reveal>
  );
}

type BtnProps = {
  children: string;
  variant?: "primary" | "secondary";
  href?: string;
  onClick?: (e: MouseEvent<HTMLElement>) => void;
  arrow?: boolean;
  className?: string;
  style?: CSSProperties;
  full?: boolean;
  /** Plays the site's CTA tock on press (only for the page's one main call to action). */
  sound?: boolean;
};

/**
 * Northfold's own button. Primary: ink pill with white text and an arrow. Secondary: white pill,
 * strong hairline. Hover (mouse only): the label rolls up and a copy rolls in from below, the arrow
 * nudges right; leaving rolls back faster. In-page links ("#process") scroll smoothly.
 */
export function Btn({ children, variant = "primary", href, onClick, arrow = variant === "primary", className, style, full, sound }: BtnProps) {
  const cls = ["nf-btn", `nf-btn-${variant}`, full ? "nf-btn-full" : "", className].filter(Boolean).join(" ");
  const inner = (
    <>
      <span className="nf-roll">
        <span className="nf-roll-track">
          <span className="nf-roll-line">{children}</span>
          <span className="nf-roll-line" aria-hidden="true">
            {children}
          </span>
        </span>
      </span>
      {arrow ? <ArrowRight02Icon size={16} className="nf-btn-arrow" strokeWidth={1.75} /> : null}
    </>
  );
  if (href) {
    /* Links that leave the page open in a new tab, so the template stays open behind them. */
    const away = /^https?:/.test(href);
    return (
      <Link
        href={href}
        target={away ? "_blank" : undefined}
        rel={away ? "noopener noreferrer" : undefined}
        className={cls}
        style={style}
        data-cta-sound={sound ? "" : undefined}
        onClick={(e) => (onClick ? onClick(e) : jump(e, href))}
      >
        {inner}
      </Link>
    );
  }
  return (
    <button type="button" className={cls} style={style} data-cta-sound={sound ? "" : undefined} onClick={onClick}>
      {inner}
    </button>
  );
}
