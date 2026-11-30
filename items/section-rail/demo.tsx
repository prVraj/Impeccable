"use client";

import { useSyncExternalStore, type ReactNode } from "react";
import { SectionRail, type SectionRailSection } from "./section-rail";

function subscribe(cb: () => void) {
  const mo = new MutationObserver(cb);
  mo.observe(document.documentElement, { attributes: true, attributeFilter: ["class"] });
  return () => mo.disconnect();
}
export function useDark() {
  return useSyncExternalStore(subscribe, () => document.documentElement.classList.contains("dark"), () => false);
}

const PILL =
  "card press inline-flex h-9 items-center rounded-full px-4 text-sm font-medium text-[var(--fg)] transition-[transform,box-shadow] hover:shadow-[0_0_0_1px_var(--faint)]";

/** A real Impeccable item as a picture: its own preview still, light or dark. */
function Shot({ slug, name, dark }: { slug: string; name: string; dark: boolean }) {
  return (
    <a href={`/docs/${slug}`} className="group block">
      <span className="block overflow-hidden rounded-xl border border-[var(--line)] bg-[var(--bg)]">
        <img
          src={`/previews/${slug}-${dark ? "dark" : "light"}.webp`}
          alt={`${name}, from Impeccable UI`}
          loading="lazy"
          draggable={false}
          className="block aspect-[3/2] w-full object-cover"
        />
      </span>
      <span className="mt-2 block text-[13px] font-medium text-[var(--fg)]">{name}</span>
    </a>
  );
}

function Part({ label, title, copy, children }: { label: string; title: string; copy: string; children?: ReactNode }) {
  return (
    <div className="px-5 pb-16 pt-24 @min-[40rem]:px-10 @min-[40rem]:pb-20 @min-[40rem]:pt-28">
      <p className="font-mono text-[10px] uppercase tracking-[0.12em] text-[var(--muted)]">{label}</p>
      <h3 className="mt-3 max-w-[22ch] text-[22px] font-semibold leading-[1.2] tracking-[-0.01em] text-[var(--fg)] @min-[40rem]:text-[28px]">
        {title}
      </h3>
      <p className="mt-3 max-w-[46ch] text-[14px] leading-[1.6] text-[var(--muted)]">{copy}</p>
      {children && <div className="mt-8">{children}</div>}
    </div>
  );
}

const GRID = "grid grid-cols-1 gap-5 @min-[30rem]:grid-cols-2";

/** Five sections about Impeccable UI itself, with real items as pictures. */
export function useDemoSections(): SectionRailSection[] {
  const dark = useDark();
  return [
    {
      title: "Impeccable UI",
      content: (
        <Part
          label="The library"
          title="Let's make something for Humans once again."
          copy="Components that move, made for real products. Copy one in and it feels like it was always yours. Loved by 100k+ humans."
        >
          <Shot slug="orrery-gallery" name="Orrery Gallery" dark={dark} />
        </Part>
      ),
    },
    {
      title: "Components",
      content: (
        <Part label="Pick one to explore" title="Pieces that feel alive." copy="Galleries, lists and counters that answer every scroll, hover and tap.">
          <div className={GRID}>
            <Shot slug="spindle-gallery" name="Spindle Gallery" dark={dark} />
            <Shot slug="peek-list" name="Peek List" dark={dark} />
            <Shot slug="settle-counter" name="Settle counter" dark={dark} />
            <Shot slug="sleeve-card" name="Sleeve Card" dark={dark} />
          </div>
        </Part>
      ),
    },
    {
      title: "Buttons",
      content: (
        <Part label="Press to feel" title="Buttons people want to press." copy="Every press, load and success gets its own small moment.">
          <div className={GRID}>
            <Shot slug="comet-button" name="Comet button" dark={dark} />
            <Shot slug="kitcut-button" name="Kitcut button" dark={dark} />
            <Shot slug="chip-trace-button" name="Chip Trace button" dark={dark} />
            <Shot slug="pixel-button" name="Pixel button" dark={dark} />
          </div>
        </Part>
      ),
    },
    {
      title: "Loaders",
      content: (
        <Part label="While you wait" title="Waiting, made watchable." copy="Loaders calm enough to look at for longer than a second.">
          <div className={GRID}>
            <Shot slug="liquid-orbit-loader" name="Liquid Orbit loader" dark={dark} />
            <Shot slug="tug-of-work-loader" name="Tug of Work loader" dark={dark} />
          </div>
        </Part>
      ),
    },
    {
      title: "Get started",
      content: (
        <Part label="One command" title="Make it yours today." copy="Install any item with one command, or paste a prompt and let your AI fit it to your brand.">
          <a href="/components" className={PILL}>
            Browse components
          </a>
        </Part>
      ),
    },
  ];
}

/** The preview: the five sections in their own scroll box. Scroll inside it. */
export function SectionRailDemo() {
  const sections = useDemoSections();
  return (
    <div className="card overflow-hidden rounded-2xl">
      <SectionRail sections={sections} height="min(560px, 72svh)" aria-label="Impeccable UI, in five sections" />
    </div>
  );
}
