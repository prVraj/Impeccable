import type { Metadata } from "next";
import { Inter } from "next/font/google";
import { COMPONENTS, GITHUB, GROUPS, LIBRARY, TALK, pageMetadata, sideItems } from "@/lib/site";
import { SITE } from "@/lib/seo";
import { Nav } from "@/components/templates/ember/nav";
import { Hero } from "@/components/templates/ember/hero";
import { Logos } from "@/components/templates/ember/logos";
import { Statement } from "@/components/templates/ember/statement";
import { Benefits } from "@/components/templates/ember/benefits";
import { Features } from "@/components/templates/ember/features";
import { Library } from "@/components/templates/ember/library";
import { How } from "@/components/templates/ember/how";
import { Testimonials } from "@/components/templates/ember/testimonials";
import { Faq } from "@/components/templates/ember/faq";
import { FinalCta } from "@/components/templates/ember/final-cta";
import { Footer } from "@/components/templates/ember/footer";
import { ClickPop } from "@/items/click-pop/click-pop";
import "@/components/templates/ember/landing.css";

/*
 * Ember (2026-12-05): a free landing page template for a made-up generative AI product, built from
 * Impeccable pieces. Its brand is Ember everywhere on the page; links still go to the real library.
 * The live preview at /templates/ember/preview, opened in a new tab from its page /templates/ember.
 * Kept out of search (noindex): the template page is the one people should find.
 */

/* Body text font, loaded only on this page: variable, with the optical size axis. Headings stay Geist (site-wide). */
const inter = Inter({ subsets: ["latin"], axes: ["opsz"], style: ["normal"], variable: "--font-inter", display: "swap" });

export const metadata: Metadata = {
  ...pageMetadata({
    title: "Ember: Give your AI agent taste",
    description: "Animated React components with prompts your AI coding agent understands. Paste one, and it ships.",
    path: "/templates/ember/preview",
  }),
  robots: { index: false, follow: true },
};

/** The first item of a group: there are no group pages, so group links open it. */
const firstOf = (g: (typeof GROUPS)[number]["id"]) => {
  const first = sideItems(g)[0];
  return first ? `/docs/${first.slug}` : "/components";
};

const profile = (host: string) => SITE.author.sameAs.find((u) => u.includes(host)) ?? GITHUB;

export default function EmberTemplate() {
  const latest = LIBRARY.find((i) => i.kind !== "family") ?? LIBRARY[0];
  const groups = GROUPS.map((g) => ({ id: g.id, label: g.label, count: COMPONENTS.filter((c) => c.group === g.id).length, href: firstOf(g.id) })).filter((g) => g.count > 0);

  return (
    // Clicks here get a small, soft Wavy pop in ember instead of the site's burst (user, 2026-12-07).
    // The pop draws outside .lp, so its color is a plain value: ember-300 at 60%.
    <ClickPop type="wavy" size={0.65} color="rgb(255 158 133 / 0.6)" touch={false} className={`lp ${inter.variable}`}>
      <Nav
        links={[
          { label: "Components", href: "/components" },
          { label: "Buttons", href: firstOf("buttons") },
          { label: "Backgrounds", href: firstOf("backgrounds") },
          { label: "Skills", href: firstOf("skills") },
          { label: "Blogs", href: "/blogs" },
        ]}
      />
      <div className="lp-main">
        <main>
        <Hero latest={{ name: latest.name, slug: latest.slug }} />
        <Logos />
        <Statement count={LIBRARY.length} />
        <Benefits />
        <Features links={{ prompts: "/docs/dot-board-button", buttons: firstOf("buttons"), blend: "/docs" }} />
        <Library groups={groups} />
        <How />
        <Testimonials />
        <Faq />
        <FinalCta />
        </main>
        <Footer
          talk={TALK}
          columns={[
            {
              title: "Library",
              links: [
                { label: "Components", href: "/components" },
                { label: "Buttons", href: firstOf("buttons") },
                { label: "Loaders", href: firstOf("loaders") },
                { label: "Backgrounds", href: firstOf("backgrounds") },
              ],
            },
            {
              title: "Resources",
              links: [
                { label: "Docs", href: "/docs" },
                { label: "Blogs", href: "/blogs" },
                { label: "Skills", href: firstOf("skills") },
                { label: "llms.txt", href: "/llms.txt" },
              ],
            },
            {
              title: "Follow",
              links: [
                { label: "X", href: profile("x.com"), external: true },
                { label: "GitHub", href: GITHUB, external: true },
                { label: "LinkedIn", href: profile("linkedin.com"), external: true },
                { label: "YouTube", href: profile("youtube.com"), external: true },
              ],
            },
          ]}
        />
      </div>
    </ClickPop>
  );
}
