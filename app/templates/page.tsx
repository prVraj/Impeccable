import type { Metadata } from "next";
import { DocsLayout } from "@/components/site/docs-layout";
import { Button } from "@/components/site/button";
import { SiteFooter } from "@/components/site/site-footer";
import { ArrowUpRight01Icon } from "@/components/site/hugeicons";
import { TEMPLATES, type TemplateInfo } from "@/lib/templates";
import { pageMetadata } from "@/lib/site";
import { ProChip } from "@/components/site/pro/pro-chip";
import Link from "@/components/site/link";
import { SITE } from "@/lib/seo";
import { TemplateListJsonLd } from "@/components/site/json-ld";

/**
 * /templates (2026-12-05): whole pages built from Impeccable UI pieces, free or Pro (2026-12-14). Each card shows the
 * template's name, what it is, its live preview button (always a new tab) and three screenshots. The
 * name, the screenshots and "See template" open its own page, /templates/<slug>.
 * Linked from the sidebar's Getting started group.
 */
/* The three niches, in plain words (2026-12-22). Update LEDE, DESCRIPTION and the title when a template is added. */
const LEDE =
  "Whole pages built from Impeccable UI pieces, free or Pro: a landing page for AI startups, a website for software agencies and a portfolio for designers.";

const DESCRIPTION = `React and Next.js website templates built from ${SITE.name} pieces: an AI startup landing page, a software agency website and a designer portfolio.`;

export const metadata: Metadata = pageMetadata({
  title: `React Website Templates: AI, Agency, Portfolio | ${SITE.name}`,
  description: DESCRIPTION,
  path: "/templates",
});

/* Plain CSS, so a running pnpm dev picks it up straight away. Cards rise in once; no hover on phones. */
const CSS = `
.tpl-card { animation: tpl-in 620ms var(--ease-out) backwards; }
@keyframes tpl-in { from { opacity: 0; transform: translateY(10px); } }
.tpl-bar { display: none; }
@media (min-width: 40rem) { .tpl-bar { display: inline; } }
.tpl-shots { display: grid; gap: 12px; grid-template-columns: 1fr; }
@media (min-width: 40rem) { .tpl-shots { grid-template-columns: repeat(3, 1fr); } }
.tpl-shot { display: block; overflow: hidden; border-radius: 14px; outline: 1px solid color-mix(in srgb, var(--fg) 10%, transparent); outline-offset: -1px; background: #0c0909; }
.tpl-shot img { display: block; width: 100%; height: auto; aspect-ratio: 16 / 10; object-fit: cover; transition: transform 200ms var(--ease-out); }
.tpl-actions { display: flex; flex-wrap: wrap; align-items: center; gap: 12px; flex-shrink: 0; }
@media (hover: hover) and (prefers-reduced-motion: no-preference) { .tpl-shot:hover img { transform: scale(1.02); transition-duration: 800ms; } }
@media (prefers-reduced-motion: reduce) { .tpl-card { animation: none; } .tpl-shot img { transition: none; transform: none !important; } }
`;

export default function TemplatesPage() {
  return (
    <>
      <style>{CSS}</style>
      <TemplateListJsonLd templates={TEMPLATES} description={DESCRIPTION} />
      <DocsLayout page="/templates" wide sections={[]}>
        <div className="mt-4">
          <h1 className="text-heading-32 text-balance sm:text-heading-40">
            Impeccable <span className="text-[var(--muted)]">templates</span>
          </h1>
          <p className="mt-4 max-w-2xl text-copy-16 text-pretty text-[var(--muted)] sm:text-copy-18">{LEDE}</p>
        </div>
        <ul className="mt-12 flex flex-col gap-20">
          {TEMPLATES.map((t) => (
            <li key={t.slug}>
              <TemplateCard t={t} />
            </li>
          ))}
        </ul>
        <div className="mt-20">
          <SiteFooter />
        </div>
      </DocsLayout>
    </>
  );
}

function TemplateCard({ t }: { t: TemplateInfo }) {
  const page = `/templates/${t.slug}`;
  return (
    <article className="tpl-card" aria-labelledby={`tpl-${t.slug}`}>
      <div className="flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between">
        <div className="max-w-2xl">
          <h2 id={`tpl-${t.slug}`} className="text-heading-32 text-balance">
            <Link href={page}>{t.name}</Link>
            {t.pro ? <ProChip large className="ml-3" /> : null}
          </h2>
          <p className="mt-3 text-copy-16 text-pretty text-[var(--muted)]">{t.description}</p>
          <p className="mt-4 flex flex-wrap items-center gap-2 text-label-14 text-[var(--muted)]">
            <span className="text-[var(--fg)]">{t.kind}</span>
            <span aria-hidden="true" className="tpl-bar">|</span>
            <span>{t.stack.join(", ")}</span>
          </p>
        </div>
        <div className="tpl-actions">
          <Button href={page} hierarchy="secondary" size="lg">
            See template
          </Button>
          {t.preview ? (
            <Button href={t.preview} target="_blank" rel="noopener noreferrer" size="lg" trailing={<ArrowUpRight01Icon />}>
              Live preview
            </Button>
          ) : null}
        </div>
      </div>
      <ul className="tpl-shots mt-8">
        {t.shots.slice(0, 3).map((s, i) => (
          <li key={s.src}>
            <Link href={page} className="tpl-shot">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={s.src} alt={s.alt} width={1600} height={1000} loading={i === 0 ? "eager" : "lazy"} decoding="async" />
            </Link>
          </li>
        ))}
      </ul>
    </article>
  );
}
