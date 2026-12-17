// Which items and templates are paid, and which product opens each one. Shared by the site (build,
// pages) and the backend (worker/pro/access.ts, worker/api/checkout.ts), so both always agree.
// scripts/items.mjs and scripts/pro-check.mjs compare these lists with every `pro: true`.

/** The membership. It opens every Pro item (code, prompts, install file), but no template. */
export const MEMBERSHIP = "pro";

/** Pro items (items/<slug>/info.ts has `pro: true`). Empty for now: the whole library is free. */
export const PRO_ITEMS: readonly string[] = [];

/** Pro templates (lib/templates.ts has `pro: true`). Each is its own one-time purchase. */
export const PRO_TEMPLATES: readonly string[] = ["sensei"];

/**
 * The prices shown on the site, before tax. The payment service charges what its own dashboard says,
 * so change both together. Missing here: the page says the price shows at checkout.
 */
export const PRICES: Readonly<Record<string, string | undefined>> = { pro: "$9", "pro-year": "$99", sensei: "$19" };

export const isProItem = (slug: string) => PRO_ITEMS.includes(slug);

/** True for anything that can be bought: the membership, or a Pro template's slug. */
export const isProduct = (product: string) => product === MEMBERSHIP || PRO_TEMPLATES.includes(product);

/** Where a template's download lives. Only its buyers can open it. */
export const templateZip = (slug: string) => `/pro/templates/${slug}.zip`;

/**
 * The product that opens a /pro file, or null when the address isn't one of ours. Only these exact
 * shapes exist (scripts/pro-files.mjs writes them), so anything unusual in an address is refused.
 */
export function productForFile(pathname: string): string | null {
  if (/^\/pro\/(code\/[a-z0-9-]+\.(tsx|jsx)\.json|prompts\/[a-z0-9-]+\.(install|blend)\.txt|r\/[a-z0-9-]+\.json)$/.test(pathname)) {
    return MEMBERSHIP;
  }
  const template = /^\/pro\/templates\/([a-z0-9-]+)\.zip$/.exec(pathname)?.[1];
  return template && PRO_TEMPLATES.includes(template) ? template : null;
}
