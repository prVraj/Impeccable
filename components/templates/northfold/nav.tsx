"use client";

import { useEffect, useRef, useState, type CSSProperties, type MouseEvent } from "react";
import Link from "@/components/site/link";
import { Cancel01Icon, Menu01Icon } from "@/components/site/hugeicons";
import { NorthfoldLogo } from "./logo";
import { Btn, jump } from "./parts";

const LINKS = [
  { label: "Services", href: "#services" },
  { label: "Process", href: "#process" },
  { label: "Work", href: "#work" },
  { label: "Pricing", href: "#pricing" },
  { label: "FAQ", href: "#faq" },
];

/**
 * A floating bar: 60px, 16px from the top, white at 80% with a blur and a hairline. Sticky.
 * Under 1024px: logo + a round menu button; the menu drops down as a white sheet under the bar
 * (500ms in, 200ms out), links stacked big in the serif. Esc closes it, focus goes in and comes back.
 */
export function Nav() {
  const [open, setOpen] = useState(false);
  const [mounted, setMounted] = useState(false);
  const button = useRef<HTMLButtonElement>(null);
  const sheet = useRef<HTMLDivElement>(null);

  useEffect(() => setMounted(true), []);

  useEffect(() => {
    if (!open) return;
    const first = sheet.current?.querySelector<HTMLElement>("a, button");
    first?.focus({ preventScroll: true });
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    const onWide = () => {
      if (window.innerWidth >= 1024) setOpen(false);
    };
    const onDown = (e: PointerEvent) => {
      const t = e.target as Node;
      if (!sheet.current?.contains(t) && !button.current?.contains(t)) setOpen(false);
    };
    window.addEventListener("keydown", onKey);
    window.addEventListener("resize", onWide);
    window.addEventListener("pointerdown", onDown);
    const btn = button.current;
    return () => {
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("resize", onWide);
      window.removeEventListener("pointerdown", onDown);
      if (document.activeElement && sheet.current?.contains(document.activeElement)) btn?.focus({ preventScroll: true });
    };
  }, [open]);

  const pick = (e: MouseEvent<HTMLElement>, href: string) => {
    setOpen(false);
    jump(e, href);
  };

  return (
    <header className="nf-nav-wrap" data-in={mounted ? "" : undefined}>
      <div className="nf-nav">
        <NorthfoldLogo />
        <nav aria-label="Main" className="nf-nav-links">
          {LINKS.map((l) => (
            <Link key={l.href} href={l.href} className="nf-nav-link" onClick={(e) => jump(e, l.href)}>
              {l.label}
            </Link>
          ))}
        </nav>
        <div className="nf-nav-cta">
          <Btn href="#work" variant="secondary">
            View work
          </Btn>
          <Btn href="#contact">Book a call</Btn>
        </div>
        <button
          ref={button}
          type="button"
          className="nf-menu-btn"
          aria-expanded={open}
          aria-controls="nf-sheet"
          aria-label={open ? "Close menu" : "Open menu"}
          onClick={() => setOpen((v) => !v)}
        >
          <Menu01Icon size={18} className="nf-menu-icon" data-hide={open ? "" : undefined} />
          <Cancel01Icon size={18} className="nf-menu-icon" data-hide={open ? undefined : ""} />
        </button>
      </div>
      <div ref={sheet} id="nf-sheet" className="nf-sheet" data-open={open ? "" : undefined} inert={!open}>
        <nav aria-label="Menu" className="nf-sheet-links">
          {LINKS.map((l, i) => (
            <Link key={l.href} href={l.href} className="nf-sheet-link" style={{ "--i": i } as CSSProperties} onClick={(e) => pick(e, l.href)}>
              {l.label}
            </Link>
          ))}
        </nav>
        <div className="nf-sheet-cta" style={{ "--i": LINKS.length } as CSSProperties}>
          <Btn href="#work" variant="secondary" full onClick={(e) => pick(e, "#work")}>
            View work
          </Btn>
          <Btn href="#contact" full onClick={(e) => pick(e, "#contact")}>
            Book a call
          </Btn>
        </div>
      </div>
    </header>
  );
}
