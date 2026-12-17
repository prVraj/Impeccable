// The one footer row: who built it on the left, the pricing and legal pages on the right. Used on the
// home page, /pricing, /account, /templates and the legal pages. Docs pages have no footer. On phones
// the two sides stack.

import Link from "@/components/site/link";
import { AUTHOR } from "@/lib/site";

const LINKS = [
  ["Pricing", "/pricing"],
  ["Terms", "/terms"],
  ["Privacy", "/privacy"],
  ["Refunds", "/refunds"],
  ["License", "/license"],
] as const;

const CSS = `
.foot { display: flex; flex-direction: column; align-items: center; gap: 4px; }
.foot a { padding-block: 8px; }
.foot-links { display: flex; flex-wrap: wrap; justify-content: center; column-gap: 8px; }
.foot-links li { display: flex; align-items: center; gap: 8px; }
@media (min-width: 40rem) { .foot { flex-direction: row; justify-content: space-between; } }
@media (hover: hover) { .foot-links a:hover { color: var(--fg); } }
`;

export function SiteFooter() {
  return (
    <footer className="foot text-label-13 text-[var(--muted)]">
      <style>{CSS}</style>
      <p>
        Built by{" "}
        <a
          href={AUTHOR.href}
          target="_blank"
          rel="noopener noreferrer"
          className="text-[var(--fg)] underline decoration-[var(--line)] underline-offset-4"
        >
          {AUTHOR.name}
        </a>
        .
      </p>
      <nav aria-label="Pricing and legal">
        <ul className="foot-links">
          {LINKS.map(([name, href], i) => (
            <li key={href}>
              {i > 0 && <span aria-hidden="true">·</span>}
              <Link href={href}>{name}</Link>
            </li>
          ))}
        </ul>
      </nav>
    </footer>
  );
}
