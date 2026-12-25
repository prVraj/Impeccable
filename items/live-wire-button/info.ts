import type { ItemInfo } from "@/lib/site";

export const info: ItemInfo = {
  slug: "live-wire-button",
  name: "Live Wire button",
  group: "buttons",
  category: "Button",
  // Short line for the docs home, search and family cards.
  blurb: "A wire of light whose two ends reach for your pointer.",
  // Two lines at most: the line under the page title, the meta description and the install description.
  description:
    "A wire of light runs round a dark pill, its ends almost touching at your pointer. Press and they meet. Use it on the one main action of a page.",
  tags: ["Button", "Glow", "Pointer", "No extra packages", "Light + dark", "Mobile"],
  // When it was added (newest shows first in search and on the home page).
  added: "2026-12-25 14:10",
  // Search words for Google and AI tools (see the seo field in lib/site.ts). The visible name stays as it is.
  seo: { keyword: "electric border button react", title: "Electric Border Button for React" },
};
