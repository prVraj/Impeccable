// What Pro is: which items and templates need a key, and the two plans. The site and the backend (worker/)
// both read this file, so a number changed here changes everywhere. Payment links: lib/buy.ts.
// How it all fits: docs/PAYMENTS.md. scripts/items.mjs and scripts/pro-check.mjs compare the two lists
// with every `pro: true`. Keep this file free of imports: scripts/pro-files.mjs loads it on its own.

/** Pro items (items/<slug>/info.ts has `pro: true`). Everything not listed here is free. */
export const PRO_ITEMS: readonly string[] = ["star-flurry", "foil-stack", "tidepool-slider", "click-pop", "cube-flip-image", "particle-wake", "glue-navbar", "linen-gallery", "linen-image"];

/** Pro templates (lib/templates.ts has `pro: true`). */
export const PRO_TEMPLATES: readonly string[] = ["sensei"];

export type PlanId = "monthly" | "lifetime";

/** What is counted on its own: items (components, backgrounds, animations, interactions...) and page templates. */
export type Kind = "items" | "templates";
export type Limits = Readonly<Record<Kind, number>>;

export type Plan = {
  name: string;
  /** Shown on the site, before tax. The payment service charges what its own dashboard says: change both. */
  price: string;
  /** What follows the price. */
  per: string;
  /** How many different Pro items, and how many Pro templates, the key opens per paid month. null: no limit. */
  limit: Limits | null;
  /** How many devices can use the key at the same time. */
  devices: number;
};

export const PLANS: Readonly<Record<PlanId, Plan>> = {
  monthly: { name: "Monthly", price: "$12", per: "a month", limit: { items: 8, templates: 2 }, devices: 1 },
  lifetime: { name: "Lifetime", price: "$129", per: "once", limit: null, devices: 2 },
};

/** Monthly's templates in words. While fewer Pro templates exist than a month opens, it says so (going live, 2026-12-31). */
export function templatesLine(templates: string): string {
  const most = PLANS.monthly.limit!.templates;
  const ready = PRO_TEMPLATES.length;
  if (ready >= most) return `${most} ${templates} every month, as a zip`;
  return `Up to ${most} ${templates} a month, as a zip (${ready} ready now, more coming)`;
}

export const isProItem = (slug: string) => PRO_ITEMS.includes(slug);

/** True for anything a key opens: a Pro item or a Pro template. */
export const isPro = (slug: string) => PRO_ITEMS.includes(slug) || PRO_TEMPLATES.includes(slug);

/** Which of the two counts a Pro item or template belongs to. */
export const kindOf = (slug: string): Kind => (PRO_TEMPLATES.includes(slug) ? "templates" : "items");

/** How many of one kind are among these. */
export const countOf = (kind: Kind, slugs: readonly string[]) => slugs.filter((s) => kindOf(s) === kind).length;

/** The download of a Pro template. */
export const zipPath = (slug: string) => `/pro/templates/${slug}.zip`;

/** Which item or template a /pro address belongs to. undefined: there is no such paid file. */
export function slugForFile(pathname: string): string | undefined {
  const item = pathname.match(/^\/pro\/(?:code\/([a-z0-9-]+)\.(?:tsx|jsx)\.json|prompts\/([a-z0-9-]+)\.(?:install|blend)\.txt)$/);
  const slug = item?.[1] ?? item?.[2];
  if (slug) return PRO_ITEMS.includes(slug) ? slug : undefined;
  const template = pathname.match(/^\/pro\/templates\/([a-z0-9-]+)\.zip$/)?.[1];
  return template && PRO_TEMPLATES.includes(template) ? template : undefined;
}
