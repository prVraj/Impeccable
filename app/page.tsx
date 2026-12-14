import Link from "@/components/site/link";
import { Button } from "@/components/site/button";
import { BrowseButton } from "@/components/site/browse-button";
import { Header } from "@/components/site/header";
import { IMac } from "@/components/site/imac";
import { Arrow, GitHub } from "@/components/site/icons";
import { AUTHOR, GITHUB, newestFirst, pageMetadata } from "@/lib/site";
import { SITE } from "@/lib/seo";
import { SiteJsonLd } from "@/components/site/json-ld";

export const metadata = pageMetadata({ title: SITE.title, description: SITE.description, path: "/" });

/** One screen, nothing to scroll: the promise, two ways in. */
export default function Home() {
  // The newest item (by the date in its info.ts), not counting family pages.
  const latest = newestFirst().find((i) => i.kind !== "family")!;
  return (
    <div className="flex min-h-dvh flex-col">
      <SiteJsonLd />
      <Header />
      <main className="relative flex flex-1 items-center overflow-hidden">
        <div
          className="dots fade-edges pointer-events-none absolute inset-0"
          aria-hidden="true"
        />
        <div className="relative mx-auto grid w-full max-w-6xl items-center gap-12 px-4 py-12 sm:px-6 lg:grid-cols-[1fr_1.05fr] lg:gap-16">
          <div className="flex flex-col items-center text-center lg:items-start lg:text-left">
            <Link
              href={`/docs/${latest.slug}`}
              className="card press group inline-flex items-center gap-2 rounded-full py-1 pr-3 pl-1 text-label-13"
            >
              <span className="btn-brand rounded-full px-2 py-0.5 text-label-11 font-medium">
                New
              </span>
              <span className="text-[var(--muted)] transition-colors group-hover:text-[var(--fg)]">
                {latest.name}
              </span>
              <Arrow className="size-3.5 text-[var(--muted)] transition-transform group-hover:translate-x-0.5" />
            </Link>

            <h1 className="mt-6 max-w-xl text-heading-40 text-balance sm:text-heading-48">
              Let&rsquo;s make something for Humans once again.
            </h1>
            <p className="mt-5 max-w-md text-copy-16 text-pretty text-[var(--muted)] sm:text-copy-18">
              React animations made with care. Each one comes with the code and
              two prompts for your AI tool.
            </p>

            <div className="mt-8 flex flex-wrap items-center justify-center gap-3 lg:justify-start">
              <BrowseButton />
              <Button href={GITHUB} hierarchy="secondary" size="lg" leading={<GitHub />} data-cta-sound>
                Star on GitHub
              </Button>
            </div>
          </div>
          <IMac />
        </div>
      </main>
      <footer className="relative px-4 pb-6 text-center text-label-12 text-[var(--muted)]">
        Built by{" "}
        <a
          href={AUTHOR.href}
          target="_blank"
          rel="noopener noreferrer"
          className="text-[var(--fg)] underline decoration-[var(--line)] underline-offset-4 hover:decoration-[var(--fg)]"
        >
          {AUTHOR.name}
        </a>
        . The free library is open source.
      </footer>
    </div>
  );
}
