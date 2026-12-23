import type { CSSProperties } from "react";
import { existsSync } from "node:fs";
import { join } from "node:path";
import { ProChip } from "@/components/site/pro/pro-chip";
import { TemplateButton } from "@/components/site/pro/template-button";
import { DocsLayout } from "@/components/site/docs-layout";
import { Button } from "@/components/site/button";
import Link from "@/components/site/link";
import { LibraryCard } from "@/components/site/library-card";
import { ArrowUpRight01Icon, CodeIcon } from "@/components/site/hugeicons";
import { COMPONENTS, GITHUB } from "@/lib/site";
import { TEMPLATES, type TemplateInfo } from "@/lib/templates";
import { TemplateJsonLd } from "@/components/site/json-ld";

/**
 * One template's own page (/templates/<slug>, 2026-12-05). Everything comes from its entry in
 * lib/templates.ts: name and short lines, the live preview button (always a new tab), real
 * screenshots (wide cover, a pair, wide again), what's inside, and the Impeccable pieces it uses
 * as the same cards as /components. Free: the code button opens its folder on GitHub. Pro (2026-12-14):
 * "Get the code" asks for a Pro key (or shows the two plans) and then downloads the zip, and the live preview only when its code is in this
 * build: the public repo has no Pro source, so there it says "Coming soon" and the screenshots stay.
 * "More templates" (2026-12-22) links the other templates by name and niche, so each page links the others
 * with words that say who they are for.
 */

/** The preview's address, only when its page is part of this build (a public clone has no Pro code). */
const livePreview = (t: TemplateInfo) =>
  t.preview && existsSync(join(process.cwd(), "app", t.preview, "page.tsx")) ? t.preview : undefined;

const hasStill = (slug: string) =>
  ["light", "dark"].every((t) => existsSync(join(process.cwd(), "public/previews", `${slug}-${t}.webp`)));

/*
 * Plain CSS so a running pnpm dev picks it up. Slow in, fast out; no hover on phones.
 * The lib-* rules are the /components card rules (app/components/page.tsx), so the piece cards match.
 */
const CSS = `
.tpd-in { animation: tpd-in 700ms var(--ease-out) backwards; animation-delay: calc(var(--i, 0) * 80ms); }
@keyframes tpd-in { from { opacity: 0; transform: translateY(10px); } }
.tpd-shots { display: grid; gap: 12px; grid-template-columns: 1fr; }
@media (min-width: 40rem) { .tpd-shots { grid-template-columns: 1fr 1fr; } .tpd-wide { grid-column: 1 / -1; } }
.tpd-shot { position: relative; display: block; overflow: hidden; border-radius: 16px; outline: 1px solid color-mix(in srgb, var(--fg) 10%, transparent); outline-offset: -1px; background: #0c0909; }
.tpd-shot img { display: block; width: 100%; height: auto; aspect-ratio: 16 / 10; object-fit: cover; transition: transform 200ms var(--ease-out); }
.tpd-open { position: absolute; right: 16px; bottom: 16px; opacity: 0; transform: translateY(6px); transition: opacity 160ms var(--ease-out), transform 160ms var(--ease-out); pointer-events: none; }
@media (hover: hover) and (prefers-reduced-motion: no-preference) {
  .tpd-shot:hover img { transform: scale(1.015); transition-duration: 900ms; }
  .tpd-shot:hover .tpd-open { opacity: 1; transform: none; transition-duration: 500ms; }
}
.tpd-shot:focus-visible .tpd-open { opacity: 1; transform: none; }
.tpd-head { display: flex; flex-direction: column; gap: 32px; }
@media (min-width: 64rem) { .tpd-head { flex-direction: row; align-items: flex-end; justify-content: space-between; } }
.tpd-sec { margin-top: 80px; }
.tpd-feats { display: grid; column-gap: 40px; margin-top: 24px; }
@media (min-width: 40rem) { .tpd-feats { grid-template-columns: 1fr 1fr; } }
.tpd-feat { padding-block: 20px; border-top: 1px dashed color-mix(in srgb, var(--fg) 14%, transparent); }
.tpd-open { display: inline-flex; align-items: center; gap: 6px; padding: 6px 12px; border-radius: 999px; background: rgb(0 0 0 / 0.8); color: #fff; backdrop-filter: blur(8px); }
.tpd-chip { padding: 2px 10px; border-radius: 999px; border: 1px solid var(--line); color: var(--fg); }
.tpd-end { display: flex; flex-direction: column; gap: 20px; margin: 80px 0 32px; padding-top: 40px; border-top: 1px dashed color-mix(in srgb, var(--fg) 14%, transparent); }
@media (min-width: 40rem) { .tpd-end { flex-direction: row; align-items: center; justify-content: space-between; } }
.lib-card { animation: lib-in 520ms var(--ease-out) backwards; animation-delay: calc(min(var(--i), 9) * 40ms); }
@keyframes lib-in { from { opacity: 0; transform: translateY(10px); } }
.lib-card { transition: background-color 200ms var(--ease-out), transform 160ms var(--ease-out); }
.lib-arrow { opacity: 0; transform: translateX(-4px); transition: opacity 200ms var(--ease-out), transform 200ms var(--ease-out); }
.lib-still { transition: filter 360ms var(--ease-out), transform 360ms var(--ease-out); }
.lib-live { opacity: 0; filter: blur(8px); transform: scale(1.03);
  transition: opacity 280ms var(--ease-out), filter 380ms var(--ease-out), transform 380ms var(--ease-out); }
.lib-live[data-shown] { opacity: 1; filter: none; transform: none; }
.lib-card[data-live] .lib-still { filter: blur(4px); transform: scale(1.02); }
.lib-sheet { transition: transform 260ms var(--ease-out); }
.lib-live .imac-power-on { animation: none; }
.lib-live .imac-power-flash { display: none; }
@media (hover: hover) {
  .lib-card:hover, .lib-card:focus-visible { background-color: color-mix(in srgb, var(--fg) 4%, var(--sheet)); }
  .lib-card:hover .lib-arrow, .lib-card:focus-visible .lib-arrow { opacity: 1; transform: none; }
  .lib-card:hover .lib-sheet { transform: translateY(-3px); }
}
@media (prefers-reduced-motion: reduce) {
  .tpd-in, .lib-card { animation: none; }
  .tpd-shot img, .tpd-open { transition: none; }
  .lib-arrow, .lib-sheet { transition: opacity 150ms; transform: none !important; }
}
`;

/** The live preview always opens in its own tab, so this page stays open behind it. */
function PreviewButton({ preview, size = "lg" }: { preview?: string; size?: "md" | "lg" }) {
  if (!preview) {
    return (
      <Button hierarchy="secondary" size={size} disabled>
        Coming soon
      </Button>
    );
  }
  return (
    <Button href={preview} target="_blank" rel="noopener noreferrer" size={size} trailing={<ArrowUpRight01Icon />}>
      Live preview
    </Button>
  );
}

export function TemplatePage({ t }: { t: TemplateInfo }) {
  const pieces = t.pieces.map((s) => COMPONENTS.find((c) => c.slug === s)).filter((c): c is (typeof COMPONENTS)[number] => !!c);
  const code = `${GITHUB}/tree/main/components/templates/${t.slug}`;
  const preview = livePreview(t);
  const [cover, ...rest] = t.shots;
  const others = TEMPLATES.filter((o) => o.slug !== t.slug);

  return (
    <>
      <style>{CSS}</style>
      <TemplateJsonLd t={t} />
      <DocsLayout page={`/templates/${t.slug}`} backTo="/templates" wide sections={[]}>
        <header className="tpd-in tpd-head mt-4">
          <div className="max-w-2xl">
            <p className="flex flex-wrap items-center gap-2 text-label-14 text-[var(--muted)]">
              <span className="text-[var(--fg)]">{t.kind}</span>
              <span aria-hidden="true">·</span>
              <span>{t.pro ? "Pro license" : "Free, MIT"}</span>
            </p>
            <h1 className="mt-3 text-heading-32 text-balance sm:text-heading-40">
              {t.name} <span className="text-[var(--muted)]">template</span>
              {t.pro ? <ProChip large className="ml-3" /> : null}
            </h1>
            <p className="mt-4 text-copy-16 text-pretty text-[var(--muted)] sm:text-copy-18">{t.description}</p>
          </div>
          <div className="flex shrink-0 flex-wrap items-center gap-3">
            <PreviewButton preview={preview} />
            {t.pro ? (
              <TemplateButton slug={t.slug} name={t.name} />
            ) : (
              <Button href={code} hierarchy="secondary" size="lg" leading={<CodeIcon />}>
                Get the code
              </Button>
            )}
          </div>
        </header>

        {/* Real screenshots. Each one opens the live preview in a new tab. */}
        <ul className="tpd-shots mt-12">
          {[cover, ...rest].map((s, i) => (
            <li key={s.src} className={`tpd-in ${i === 0 || i === t.shots.length - 1 ? "tpd-wide" : ""}`} style={{ "--i": i + 1 } as CSSProperties}>
              {preview ? (
                <a href={preview} target="_blank" rel="noopener noreferrer" className="tpd-shot">
                  {/* The picture's own alt text, so search engines can read it too; the link adds where it goes. */}
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={s.src} alt={s.alt} width={1600} height={1000} loading={i === 0 ? "eager" : "lazy"} decoding="async" />
                  <span className="tpd-open text-label-13">
                    Live preview <ArrowUpRight01Icon size={14} />
                    <span className="sr-only"> (opens in a new tab)</span>
                  </span>
                </a>
              ) : (
                <div className="tpd-shot">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={s.src} alt={s.alt} width={1600} height={1000} loading={i === 0 ? "eager" : "lazy"} decoding="async" />
                </div>
              )}
            </li>
          ))}
        </ul>

        <section className="tpd-sec" aria-labelledby="tpd-inside">
          <h2 id="tpd-inside" className="text-heading-24">What’s inside</h2>
          <ul className="tpd-feats">
            {t.features.map((f) => (
              <li key={f.title} className="tpd-feat">
                <h3 className="text-heading-16">{f.title}</h3>
                <p className="mt-1 text-copy-14 text-pretty text-[var(--muted)]">{f.text}</p>
              </li>
            ))}
          </ul>
          <p className="mt-4 flex flex-wrap items-center gap-2 text-label-14 text-[var(--muted)]">
            Built with
            {t.stack.map((s) => (
              <span key={s} className="tpd-chip text-label-13">
                {s}
              </span>
            ))}
          </p>
        </section>

        {pieces.length ? (
          <section className="tpd-sec" aria-labelledby="tpd-pieces">
            <h2 id="tpd-pieces" className="text-heading-24">Made from these pieces</h2>
            <p className="mt-2 text-copy-16 text-[var(--muted)]">Each one has its own page with the code and two prompts.</p>
            <ul className="mt-4 grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
              {pieces.map((p, n) => (
                <li key={p.slug} className="flex">
                  <LibraryCard slug={p.slug} name={p.name} blurb={p.blurb} still={hasStill(p.slug)} index={n} heading="h3" />
                </li>
              ))}
            </ul>
          </section>
        ) : null}

        {others.length ? (
          <section className="tpd-sec" aria-labelledby="tpd-more">
            <h2 id="tpd-more" className="text-heading-24">More templates</h2>
            <ul className="tpd-feats">
              {others.map((o) => (
                <li key={o.slug} className="tpd-feat">
                  <h3 className="text-heading-16">
                    <Link href={`/templates/${o.slug}`} className="underline decoration-[var(--line)] underline-offset-4">
                      {o.name}, {o.pro ? "a Pro" : "a free"} {o.seo.keyword}
                    </Link>
                  </h3>
                  <p className="mt-1 text-copy-14 text-pretty text-[var(--muted)]">{o.description}</p>
                </li>
              ))}
            </ul>
          </section>
        ) : null}

        <section className="tpd-end" aria-label={`Open ${t.name}`}>
          <p className="text-copy-16 text-pretty text-[var(--muted)]">
            {t.pro ? (
              <>
                <span className="text-[var(--fg)]">{t.name} is a Pro template.</span> Any Pro key opens it: you get the full code as a zip, under the <Link href="/license" className="text-[var(--fg)] underline decoration-[var(--line)] underline-offset-4">Pro license</Link>.
              </>
            ) : (
              <>
                <span className="text-[var(--fg)]">{t.name} is free.</span> Open it, then take the code from GitHub.
              </>
            )}
          </p>
          <PreviewButton preview={preview} size="md" />
        </section>
      </DocsLayout>
    </>
  );
}
