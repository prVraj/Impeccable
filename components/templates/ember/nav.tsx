"use client";

import { useEffect, useRef, useState, type CSSProperties } from "react";
import Link from "@/components/site/link";
import { EmberLogo } from "./logo";
import { Cancel01Icon, Menu01Icon } from "@/components/site/hugeicons";
import { Cta } from "./parts";

export type NavLink = { label: string; href: string };

/**
 * The landing page's own navbar: 72px, sticky, with a hairline under it. At the top it sits on the
 * page; after 24px of scroll it gets the page color at 72% with a soft blur. Under 1200px it gets
 * a square menu button that opens a full-screen sheet (opens slow, closes fast). No hover there.
 */
export function Nav({ links }: { links: NavLink[] }) {
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  const [mounted, setMounted] = useState(false);
  const button = useRef<HTMLButtonElement>(null);
  const sheet = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setMounted(true);
    const on = () => setScrolled(window.scrollY > 24);
    on();
    window.addEventListener("scroll", on, { passive: true });
    return () => window.removeEventListener("scroll", on);
  }, []);

  // The sheet: Esc closes it, the page underneath doesn't scroll, focus moves in and comes back.
  useEffect(() => {
    if (!open) return;
    const root = document.documentElement;
    const before = root.style.overflow;
    root.style.overflow = "hidden";
    const first = sheet.current?.querySelector<HTMLElement>("a, button");
    first?.focus({ preventScroll: true });
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    const onWide = () => {
      if (window.innerWidth >= 1200) setOpen(false);
    };
    window.addEventListener("keydown", onKey);
    window.addEventListener("resize", onWide);
    const btn = button.current;
    return () => {
      root.style.overflow = before;
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("resize", onWide);
      btn?.focus({ preventScroll: true });
    };
  }, [open]);

  return (
    <>
      <header className="lp-nav" data-scrolled={scrolled ? "" : undefined} data-in={mounted ? "" : undefined}>
        <div className="lp-frame lp-nav-in">
          <EmberLogo className="lp-rise" style={{ "--d": "150ms" } as CSSProperties} />
          <nav aria-label="Main" className="lp-nav-links">
            {links.map((l, i) => (
              <Link key={l.href + l.label} href={l.href} target="_blank" rel="noopener noreferrer" className="lp-nav-link lp-navtext lp-rise" style={{ "--d": `${210 + i * 60}ms` } as CSSProperties}>
                {l.label}
              </Link>
            ))}
          </nav>
          <div className="lp-nav-cta lp-rise" style={{ "--d": `${210 + links.length * 60}ms` } as CSSProperties}>
            <Cta href="/components">Browse components</Cta>
          </div>
          <button
            ref={button}
            type="button"
            className="lp-menu-btn lp-rise"
            style={{ "--d": "210ms" } as CSSProperties}
            aria-expanded={open}
            aria-controls="lp-sheet"
            aria-label={open ? "Close menu" : "Open menu"}
            onClick={() => setOpen((v) => !v)}
          >
            <Menu01Icon size={20} className="lp-menu-icon" data-hide={open ? "" : undefined} />
            <Cancel01Icon size={20} className="lp-menu-icon" data-hide={open ? undefined : ""} />
          </button>
        </div>
      </header>
      <div
        ref={sheet}
        id="lp-sheet"
        className="lp-sheet"
        data-open={open ? "" : undefined}
        aria-hidden={!open}
        inert={!open}
        role="dialog"
        aria-modal="true"
        aria-label="Menu"
      >
        <nav aria-label="Menu" className="lp-sheet-links">
          {links.map((l, i) => (
            <Link key={l.href + l.label} href={l.href} target="_blank" rel="noopener noreferrer" className="lp-sheet-link lp-h2" style={{ "--i": i } as CSSProperties} onClick={() => setOpen(false)}>
              {l.label}
            </Link>
          ))}
        </nav>
        <div className="lp-sheet-cta" style={{ "--i": links.length } as CSSProperties}>
          <Cta href="/components" short="Browse all">Browse components</Cta>
        </div>
      </div>
    </>
  );
}
