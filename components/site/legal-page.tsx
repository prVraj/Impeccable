// Shows one legal text (content/legal/<slug>.md) as a page, in the blog post reading layout: a quiet top
// bar, the four legal pages in the left margin (a row above the title on phones), the words in the middle,
// "On this page" on the right, the footer at the end. The words are never changed here: the file is read
// when the site is built and only its marks become headings, lists, tables, bold and links. It knows just
// the marks those files use, so no package is needed.

import { readFileSync } from "node:fs";
import { join } from "node:path";
import type { ReactNode } from "react";
import { BLOG_CSS } from "@/components/site/blog-parts";
import { BlogShell } from "@/components/site/blog-shell";
import Link from "@/components/site/link";
import { SiteFooter } from "@/components/site/site-footer";
import { Toc } from "@/components/site/toc";
import { LEGAL, type LegalSlug } from "@/lib/legal";

const LINK = "text-[var(--fg)] underline decoration-[var(--line)] underline-offset-4";
const CSS = `
.legal-nav { display: flex; flex-wrap: wrap; gap: 4px 16px; }
@media (min-width: 64rem) { .legal-nav { flex-direction: column; gap: 2px; } }
.legal-nav a { padding-block: 6px; color: var(--muted); transition: color 200ms var(--ease-out); }
.legal-nav a[aria-current="page"] { color: var(--fg); font-weight: 600; }
@media (hover: hover) { .legal-nav a:hover { color: var(--fg); } }
.legal-table { margin-top: 1.5rem; overflow-x: auto; border-radius: 12px; }
.blog-prose > .legal-table { max-width: 40rem; }
.legal-table table { width: 100%; min-width: 560px; text-align: left; }
.legal-table th, .legal-table td { padding: 12px 16px; vertical-align: top; border-bottom: 1px solid var(--line); }
.legal-table tr:last-child td { border-bottom: 0; }
.legal-foot { max-width: 47.5rem; margin: 96px auto 0; }
`;

/** The menu reads in the order people look for them. */
const ORDER = (["terms", "privacy", "refunds", "license"] as const).map((slug) => LEGAL.find((l) => l.slug === slug)!);

function LegalNav({ slug }: { slug: LegalSlug }) {
  return (
    <nav aria-label="Legal pages">
      <p className="mb-2 hidden text-label-13 text-[var(--muted)] lg:block">Legal</p>
      <ul className="legal-nav text-label-14">
        {ORDER.map((l) => (
          <li key={l.slug}>
            <Link href={`/${l.slug}`} aria-current={l.slug === slug ? "page" : undefined}>
              {l.short}
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}

/** **bold**, the site's own page addresses and email addresses; everything else is plain text. */
function words(text: string): ReactNode[] {
  return text.split(/(\*\*[^*]+\*\*|(?<![\w/.])\/(?:orders|pricing|license|terms|privacy|refunds)\b|[\w.+-]+@[\w-]+\.[a-z]+)/g).map((part, i) => {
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

  const title = blocks.find((b) => b.startsWith("# "))?.slice(2) ?? "";
  const updated = blocks.find((b) => b.startsWith("Last updated"));
  const body = blocks.filter((b) => !b.startsWith("# ") && b !== updated);

  return (
    <>
      <style>{BLOG_CSS + CSS}</style>
      <BlogShell back={<LegalNav slug={slug} />} toc={sections.length > 1 ? <Toc sections={sections} /> : undefined}>
        <div className="mx-auto max-w-[47.5rem]">
          <article>
            <header className="blog-col">
              {updated ? <p className="text-label-14 text-[var(--muted)]">{updated}</p> : null}
              <h1 className="mt-4 text-heading-32 text-balance sm:text-heading-40">{title}</h1>
            </header>
            <div className="blog-prose blog-body">
              {body.map((b, i) => {
                if (b.startsWith("## ")) return <h2 key={i} id={idOf(b.slice(3))}>{b.slice(3)}</h2>;
                if (b.startsWith("- ")) return <ul key={i}>{b.split(/\n(?=- )/).map((l, n) => <li key={n}>{words(l.slice(2))}</li>)}</ul>;
                if (b.startsWith("|")) {
                  const [head, , ...rows] = b.split("\n").map(cells);
                  return (
                    <div key={i} className="card legal-table text-copy-14" tabIndex={0} role="region" aria-label={head.join(", ")}>
                      <table>
                        <thead><tr>{head.map((c) => <th key={c} scope="col" className="font-medium text-[var(--fg)]">{c}</th>)}</tr></thead>
                        <tbody>{rows.map((r, n) => <tr key={n}>{r.map((c, m) => <td key={m}>{words(c)}</td>)}</tr>)}</tbody>
                      </table>
                    </div>
                  );
                }
                return <p key={i}>{words(b)}</p>;
              })}
            </div>
          </article>
          <div className="legal-foot"><SiteFooter /></div>
        </div>
      </BlogShell>
    </>
  );
}
