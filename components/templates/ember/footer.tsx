import Link from "@/components/site/link";
import { EmberLogo } from "./logo";

export type FooterColumn = { title: string; links: { label: string; href: string; external?: boolean }[] };

export function Footer({ columns, talk }: { columns: FooterColumn[]; talk: string }) {
  return (
    <footer className="lp-footer">
      {/* One section with the closing CTA: the line over the copyright row stays rail to rail. */}
      <div className="lp-sec lp-sec-joined">
        <div className="lp-frame lp-footer-top">
          <div className="lp-footer-brand">
            <EmberLogo />
            <p className="lp-small">Animated React components, made for humans.</p>
          </div>
          <nav className="lp-footer-cols" aria-label="Footer">
            {columns.map((c) => (
              <div key={c.title} className="lp-footer-col">
                <p className="lp-footer-title">{c.title}</p>
                <ul>
                  {c.links.map((l) => (
                    <li key={l.label}>
                      <Link href={l.href} className="lp-footer-link lp-small" target="_blank" rel="noopener noreferrer">
                        {l.label}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </nav>
        </div>
        <i className="lp-railx" aria-hidden="true" />
      </div>
      <div className="lp-frame lp-footer-bottom">
        <p className="lp-small">© 2026 Ember. MIT license.</p>
        <Link href={talk} className="lp-small lp-footer-link" target="_blank" rel="noopener noreferrer">
          Built by Vraj
        </Link>
      </div>
    </footer>
  );
}
