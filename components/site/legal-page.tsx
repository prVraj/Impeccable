// Shows one legal text (content/legal/<slug>.md) as a page. The words are never changed here: the file
// is read when the site is built and only its marks become headings, lists, tables, bold and links.
// It knows just the marks those files use, so no package is needed.

import { readFileSync } from "node:fs";
import { join } from "node:path";
import type { ReactNode } from "react";
import { DocsLayout } from "@/components/site/docs-layout";
import Link from "@/components/site/link";
import { SiteFooter } from "@/components/site/site-footer";
import type { LegalSlug } from "@/lib/legal";

const LINK = "text-[var(--fg)] underline decoration-[var(--line)] underline-offset-4";
const CSS = `
.legal h2 { margin-top: 48px; margin-bottom: 12px; scroll-margin-top: 80px; }
.legal p, .legal ul { margin-top: 12px; }
.legal ul { list-style: disc; padding-left: 20px; }
.legal li + li { margin-top: 8px; }
.legal a { overflow-wrap: anywhere; }
.legal-table { margin-top: 20px; overflow-x: auto; }
.legal-table table { width: 100%; min-width: 560px; text-align: left; }
.legal-table th, .legal-table td { padding: 12px 16px; vertical-align: top; border-bottom: 1px solid var(--line); }
.legal-table tr:last-child td { border-bottom: 0; }
`;

/** **bold**, the site's own page addresses and email addresses; everything else is plain text. */
function words(text: string): ReactNode[] {
  return text.split(/(\*\*[^*]+\*\*|(?<![\w/.])\/(?:account|pricing|license|terms|privacy|refunds)\b|[\w.+-]+@[\w-]+\.[a-z]+)/g).map((part, i) => {
    if (i % 2 === 0) return part;
    if (part.startsWith("**")) return <strong key={i} className="font-medium text-[var(--fg)]">{words(part.slice(2, -2))}</strong>;
    if (part.startsWith("/")) return <Link key={i} href={part} className={LINK}>{part}</Link>;
    return <a key={i} href={`mailto:${part}`} className={LINK}>{part}</a>;
  });
}

const idOf = (title: string) => title.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
const cells = (row: string) => row.replace(/^\||\|$/g, "").split("|").map((c) => c.trim());

export function LegalPage({ slug }: { slug: LegalSlug }) {
  const text = readFileSync(join(process.cwd(), "content/legal", `${slug}.md`), "utf8");
  const blocks = text.split(/\n\s*\n/).map((b) => b.trim()).filter(Boolean);
  const sections = blocks.filter((b) => b.startsWith("## ")).map((b) => ({ id: idOf(b.slice(3)), title: b.slice(3) }));

  return (
    <DocsLayout page={`/${slug}`} sections={sections}>
      <article className="legal mt-4 text-copy-16 text-pretty text-[var(--muted)]">
        <style>{CSS}</style>
        {blocks.map((b, i) => {
          if (b.startsWith("# ")) return <h1 key={i} className="text-heading-32 text-balance text-[var(--fg)] sm:text-heading-40">{b.slice(2)}</h1>;
          if (b.startsWith("## ")) return <h2 key={i} id={idOf(b.slice(3))} className="text-heading-24 text-balance text-[var(--fg)]">{b.slice(3)}</h2>;
          if (b.startsWith("- ")) return <ul key={i}>{b.split(/\n(?=- )/).map((l, n) => <li key={n}>{words(l.slice(2))}</li>)}</ul>;
          if (b.startsWith("|")) {
            const [head, , ...rows] = b.split("\n").map(cells);
            return (
              <div key={i} className="card legal-table rounded-xl text-copy-14" tabIndex={0} role="region" aria-label={head.join(", ")}>
                <table>
                  <thead><tr>{head.map((c) => <th key={c} scope="col" className="font-medium text-[var(--fg)]">{c}</th>)}</tr></thead>
                  <tbody>{rows.map((r, n) => <tr key={n}>{r.map((c, m) => <td key={m}>{words(c)}</td>)}</tr>)}</tbody>
                </table>
              </div>
            );
          }
          return <p key={i}>{words(b)}</p>;
        })}
      </article>
      <div className="mt-20"><SiteFooter /></div>
    </DocsLayout>
  );
}
