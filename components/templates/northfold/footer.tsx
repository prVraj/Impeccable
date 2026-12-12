"use client";

import Link from "@/components/site/link";
import { NorthfoldLogo } from "./logo";
import { EMAIL, jump } from "./parts";

/* Section links jump in the page; everything else is a placeholder (#), never a real profile. */
const COLS = [
  {
    title: "Studio",
    links: [
      { label: "Services", href: "#services" },
      { label: "Process", href: "#process" },
      { label: "Work", href: "#work" },
      { label: "Pricing", href: "#pricing" },
    ],
  },
  {
    title: "Company",
    links: [
      { label: "About", href: "#about" },
      { label: "Careers", href: "#" },
      { label: "Contact", href: `mailto:${EMAIL}` },
      { label: "FAQ", href: "#faq" },
    ],
  },
  {
    title: "Follow",
    links: [
      { label: "X", href: "#" },
      { label: "LinkedIn", href: "#" },
      { label: "Dribbble", href: "#" },
      { label: "GitHub", href: "#" },
    ],
  },
];

export function Footer() {
  return (
    <footer className="nf-footer">
      <div className="nf-frame">
        <div className="nf-foot-top">
          <div className="nf-foot-brand">
            <NorthfoldLogo />
            <p className="nf-body nf-foot-line">Software big teams trust.</p>
          </div>
          <nav className="nf-foot-cols" aria-label="Footer">
            {COLS.map((c) => (
              <div key={c.title} className="nf-foot-col">
                <h2 className="nf-mono nf-foot-title">{c.title}</h2>
                <ul>
                  {c.links.map((l) => (
                    <li key={l.label}>
                      <Link
                        href={l.href}
                        className="nf-foot-link"
                        onClick={(e) => {
                          if (l.href.length > 1) jump(e, l.href);
                          else e.preventDefault();
                        }}
                      >
                        {l.label}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </nav>
        </div>
        <div className="nf-foot-bottom">
          <p className="nf-small">© 2026 Northfold. All rights reserved.</p>
          <p className="nf-small nf-foot-legal">
            <Link href="#" className="nf-foot-link" onClick={(e) => e.preventDefault()}>
              Privacy
            </Link>
            <span aria-hidden="true"> · </span>
            <Link href="#" className="nf-foot-link" onClick={(e) => e.preventDefault()}>
              Terms
            </Link>
          </p>
        </div>
      </div>
    </footer>
  );
}
