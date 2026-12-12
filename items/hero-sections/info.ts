import type { ItemInfo } from "@/lib/site";

export const info: ItemInfo = {
  slug: "hero-sections",
  kind: "family",
  name: "Hero sections",
  group: "sections",
  // Short line for the docs home, search and family cards.
  blurb: "Every hero section in the library, side by side.",
  // Two lines at most: the line under the page title, the meta description and the install description.
  description:
    "Every hero section in the library, side by side. Pick the one that fits the top of your page, then open it to try it, install it or blend it in.",
  // Its page shows its own labels (how many sections, light + dark, mobile).
  tags: [],
  // When it was added (newest shows first in search and on the home page).
  added: "2026-12-11 19:25",
  // Search words for Google and AI tools (see the seo field in lib/site.ts). The visible name stays as it is.
  seo: { keyword: "hero section", title: "Hero Section Templates for React" },
};
