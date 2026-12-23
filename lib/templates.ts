/**
 * The templates (2026-12-05). A template is a whole page built from Impeccable UI pieces. Most are free
 * (MIT); a Pro one (`pro: true`, 2026-12-14) opens with a Pro key under the Pro license, and its source
 * never reaches the public repo (see .mirror-exclude and scripts/pro-check.mjs).
 * /templates lists them; each one has its own page at /templates/<slug> (made from this entry) with
 * real screenshots (WebP, in public/templates/<slug>/), what's inside and the pieces it uses. Its live
 * preview is a separate page that always opens in a new tab.
 */
export type TemplateInfo = {
  slug: string;
  name: string;
  /** One line under the name: what kind of page it is. */
  tagline: string;
  /** What it is, in two short lines at most. */
  description: string;
  kind: string;
  /** The day it was published (YYYY-MM-DD), for the sitemap. */
  added: string;
  stack: string[];
  /**
   * Search words (2026-12-22, picked from Google's suggestions; impeccable-seo). `keyword` is the niche phrase the
   * page targets; `title` is the whole tab title (65 characters at most with the brand); `description` is the meta
   * description (120 to 160 characters); `audience` is who it is for, in structured data; `keywords` are the backups.
   */
  seo: { keyword: string; title: string; description: string; audience: string; keywords: string[] };
  /** The live preview's address (opens in a new tab); empty means "coming soon". */
  preview?: string;
  /** A Pro template: opens with a Pro key, Pro license, source kept out of the public repo. */
  pro?: boolean;
  /** Impeccable pieces the template is built from (item slugs). Names come from the library. */
  pieces: string[];
  /** What's inside, one short line each. */
  features: { title: string; text: string }[];
  /** First = the wide cover; then pairs; the last one wide again. */
  shots: { src: string; alt: string }[];
};

export const TEMPLATES: TemplateInfo[] = [
  {
    slug: "ember",
    name: "Ember",
    tagline: "A dark landing page for an AI startup",
    description: "A calm, dark landing page template for an AI startup or AI product: a living globe, headings that write themselves in and a live agent terminal.",
    kind: "Landing page",
    added: "2026-12-05",
    stack: ["Next.js", "React", "TypeScript", "Plain CSS"],
    seo: {
      keyword: "AI startup landing page template",
      title: "Ember: Free AI Startup Landing Page Template | Impeccable UI",
      description: "Free AI startup landing page template for Next.js and React: a glowing globe, a live agent terminal and calm motion. Made for AI SaaS and agent products.",
      audience: "AI startups and AI SaaS teams",
      keywords: ["AI landing page template", "AI SaaS landing page template", "AI agent landing page template", "AI product landing page template", "Next.js landing page template"],
    },
    preview: "/templates/ember/preview",
    pieces: ["stitch-grid", "velvet-grain", "dot-board-button", "ascii-tide-button", "settle-counter", "click-pop"],
    features: [
      { title: "A globe made of light", text: "Ember points rise from the bottom of the hero and turn toward the pointer." },
      { title: "Words that arrive calmly", text: "Headings write in letter by letter; buttons wake up dot by dot." },
      { title: "A live agent terminal", text: "An agent installs a real button from one prompt, right on the page." },
      { title: "Scenes that play on hover", text: "Small isometric drawings act out each benefit, then glide back." },
      { title: "Made for phones too", text: "No hover on phones: every part works with tap, and the menu opens full screen." },
      { title: "Respects reduced motion", text: "With reduced motion on, everything is simply there, still and readable." },
      { title: "Plain CSS, one color", text: "Every class lives in one file. Change the ember tokens and the page follows." },
      { title: "Free, MIT licensed", text: "Use it for personal and commercial work. No sign up, no catch." },
    ],
    shots: [
      { src: "/templates/ember/1-hero.webp", alt: "Ember, an AI startup landing page template. Its hero: the headline \"Give your AI agent taste.\" over a glowing globe of red light points, with two dot matrix buttons." },
      { src: "/templates/ember/2-benefits.webp", alt: "Ember's benefits: four cells, each with a small isometric line drawing above a short title." },
      { src: "/templates/ember/3-features.webp", alt: "Ember's features: an agent terminal that installs a button from one prompt, beside a short title and text." },
      { src: "/templates/ember/4-cta.webp", alt: "Ember's closing call to action inside two thin rings, above the footer." },
    ],
  },
  {
    slug: "northfold",
    name: "Northfold",
    tagline: "A light website for a software agency",
    description: "A light, calm website template for a software or SaaS agency, with soft color clouds and product screens that play by themselves. Add your own work.",
    kind: "Landing page",
    added: "2026-12-05",
    stack: ["Next.js", "React", "TypeScript", "Plain CSS"],
    seo: {
      keyword: "software agency website template",
      title: "Northfold: Free Software Agency Website Template | Impeccable UI",
      description: "Free software agency website template for Next.js and React, with services that unfold, steps that play, pricing and an FAQ. For SaaS and product studios.",
      audience: "Software agencies, SaaS studios and product studios",
      keywords: ["agency website template", "agency landing page template", "SaaS agency website template", "software agency website template React", "agency website template Next.js"],
    },
    preview: "/templates/northfold/preview",
    pieces: ["stitch-grid", "settle-counter"],
    features: [
      { title: "A woven arc behind the hero", text: "Fine strands weave in once the headline lands, then drift slowly while the hero is on screen." },
      { title: "Soft color clouds", text: "Our own mesh engine: pastel clouds that breathe slowly, with fine grain and hatching." },
      { title: "Services that open slowly", text: "Each row unrolls its picture from the top; closing is quick and the rows below glide." },
      { title: "Steps that play themselves", text: "A brief types itself, a team hub links up and a launch checklist ticks off, each on a soft cloud." },
      { title: "Numbers that settle", text: "Every number and price settles into place, digit by digit, when it comes into view." },
      { title: "Made for phones too", text: "No hover on phones: every part works with tap, and every section stacks into one column." },
      { title: "Respects reduced motion", text: "With reduced motion on, every screen shows its finished frame, still and readable." },
      { title: "Free, MIT licensed", text: "Use it for personal and commercial work. No sign up, no catch." },
    ],
    shots: [
      { src: "/templates/northfold/1-hero.webp", alt: "Northfold, a software agency website template. Its hero: the serif headline \"We build SaaS that big teams trust.\" over a faint woven arc, with See our process and Book a call buttons." },
      { src: "/templates/northfold/2-services.webp", alt: "Northfold's services: four rows split by hairlines, the first one open with a calm lake photo and a short text." },
      { src: "/templates/northfold/3-process.webp", alt: "Northfold's process: three pastel cloud panels with small screens, a typed project brief, a team hub and a launch checklist." },
      { src: "/templates/northfold/4-pricing.webp", alt: "Northfold's pricing: a One project and Ongoing switch above three plans, Sprint, Build and Partner, each with a short list." },
    ],
  },
  {
    slug: "sensei",
    name: "Sensei",
    tagline: "A designer portfolio your visitors can tune",
    description: "A calm one page portfolio template for designers, with a panel that lets anyone change its font, color, corners, mood and background. Fill in one file and it’s yours.",
    kind: "Portfolio",
    added: "2026-12-12",
    stack: ["Next.js", "React", "TypeScript", "Plain CSS"],
    seo: {
      keyword: "designer portfolio template",
      title: "Sensei: Designer Portfolio Template for React | Impeccable UI",
      description: "Designer portfolio template for Next.js and React. Visitors can tune its font, color, corners, mood and background, and you fill in one file. A Pro template.",
      audience: "Designers and design engineers",
      keywords: ["portfolio template React", "Next.js portfolio template", "product designer portfolio template", "customizable portfolio template", "portfolio website template React"],
    },
    preview: "/templates/sensei/preview",
    pro: true,
    pieces: ["stitch-grid", "loupe-grid", "meteor-stripes", "velvet-grain"],
    features: [
      { title: "A panel that tunes everything", text: "Font, accent, corners, name size, spacing and background, saved for every visitor." },
      { title: "Four moods", text: "Depth tilts the page toward the pointer, Sketch draws it by hand, Rain beads it with drops, Spotlight follows with a torch." },
      { title: "Backgrounds from the library", text: "Stitch Grid, Loupe Grid, Meteor Stripes and Velvet Grain, one tap each." },
      { title: "Copy your look", text: "Tune the page, copy the settings and paste them into one file. That’s your default." },
      { title: "One file for your content", text: "Your name, bio, links, projects and work all live in content.ts." },
      { title: "Made for phones too", text: "The panel becomes a bottom sheet. No hover on phones, every part works with tap." },
      { title: "Respects reduced motion", text: "Moods and entrances go still, and every setting still works." },
      { title: "Pro license", text: "Any Pro key opens it, as a zip. Use it in your own and your clients’ projects." },
    ],
    shots: [
      { src: "/templates/sensei/1-home.webp", alt: "Sensei, a designer portfolio template. Its home: a name, a two paragraph bio with soft underlined links and two project cards, beside an open Customize panel." },
      { src: "/templates/sensei/2-panel.webp", alt: "Sensei's Customize panel with its color picker open, a violet accent, rounder corners and a faint dashed grid behind the page." },
      { src: "/templates/sensei/3-moods.webp", alt: "Sensei drawn by hand on notebook lines, with water drops on the glass and a soft warm glow at the top." },
      { src: "/templates/sensei/4-work.webp", alt: "Sensei in dark mode on its Selected work tab: three tiles playing the Stardust loader, Emoji Hero and Halo Story." },
    ],
  },
];

export const templateBySlug = (slug: string) => TEMPLATES.find((t) => t.slug === slug);
