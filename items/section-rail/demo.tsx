"use client";

import type { ReactNode } from "react";
import { SectionRail, type SectionRailSection } from "./section-rail";

const PILL =
  "card press inline-flex h-9 items-center rounded-full px-4 text-sm font-medium text-[var(--fg)] transition-[transform,box-shadow] hover:shadow-[0_0_0_1px_var(--faint)]";

/** One section of the story: a small label, a heading and two or three easy paragraphs. Big room above and below, so each title has time to grow on scroll. */
function Part({ label, title, paras, children }: { label: string; title: string; paras: string[]; children?: ReactNode }) {
  return (
    <article className="px-5 pb-40 pt-28 @min-[40rem]:px-12 @min-[40rem]:pb-56 @min-[40rem]:pt-36 @min-[60rem]:pt-44">
      <p className="text-label-12 font-medium uppercase tracking-[0.08em] text-[var(--muted)]">{label}</p>
      <h3 className="mt-3 max-w-[20ch] text-heading-24 text-[var(--fg)] @min-[40rem]:text-heading-32">{title}</h3>
      <div className="mt-6 max-w-[60ch] space-y-5">
        {paras.map((p, i) => (
          <p key={i} className="text-copy-16 text-[var(--muted)] @min-[40rem]:text-copy-18">
            {p}
          </p>
        ))}
      </div>
      {children && <div className="mt-8">{children}</div>}
    </article>
  );
}

/** Five sections about Impeccable UI itself, words only, so the titles are the only thing that moves. */
export function useDemoSections(): SectionRailSection[] {
  return [
    {
      title: "Impeccable UI",
      content: (
        <Part
          label="The library"
          title="Let's make something for Humans once again."
          paras={[
            "Impeccable UI is a library of React components that move. Every piece starts with its motion: how it arrives, how it answers your hand, and how it gets out of the way.",
            "Each item is one file you own. Copy it into your project, read it top to bottom, and change what you like. No packages to keep in step, no theme to fight.",
            "It is free and open source, written in TypeScript with a plain JavaScript copy, and loved by 100k+ humans who care how their product feels.",
          ]}
        />
      ),
    },
    {
      title: "Components",
      content: (
        <Part
          label="Pieces that feel alive"
          title="Galleries, lists and counters with a pulse."
          paras={[
            "Components are the everyday parts of a page: a gallery, a list you can peek into, a number that settles when it changes. Each one is built so the motion explains what just happened.",
            "They follow your theme in light and dark, and on phones they swap hover for a simple tap or drag, so nothing feels broken on a small screen.",
          ]}
        />
      ),
    },
    {
      title: "Buttons",
      content: (
        <Part
          label="Press to feel"
          title="Buttons people want to press."
          paras={[
            "A button is the moment someone decides. The buttons here give that moment weight: a press you can feel, a calm wait while it loads, and a small lift when it works.",
            "Every effect comes in slowly and leaves quickly, so it feels considered without ever slowing anyone down.",
            "They sit next to your own buttons without a fight, and keep their full meaning for keyboards and screen readers.",
          ]}
        />
      ),
    },
    {
      title: "Loaders",
      content: (
        <Part
          label="While you wait"
          title="Waiting, made watchable."
          paras={[
            "Nobody likes to wait, but a good loader makes the wait feel shorter. These loaders are calm enough to look at for more than a second, and clear about the fact that something is happening.",
            "With reduced motion turned on they settle into a quiet version that still says the same thing.",
          ]}
        />
      ),
    },
    {
      title: "Get started",
      content: (
        <Part
          label="One command"
          title="Make it yours today."
          paras={[
            "Install any item with one command, or copy its file by hand. Each page also gives you two prompts: Install adds the item exactly as it is, and Blend fits it to your brand after a few short questions.",
            "Pick one piece, drop it into a page you already have, and watch how it changes the feel of everything around it.",
          ]}
        >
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
