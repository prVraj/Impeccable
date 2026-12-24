import type { ItemInfo } from "@/lib/site";

export const info: ItemInfo = {
  slug: "drops-loader",
  name: "Drops loader",
  group: "loaders",
  category: "Progress bar",
  // Short line for the docs home, search and family cards.
  blurb: "A progress bar that fills with fine green pixel rain.",
  // Two lines at most: the line under the page title, the meta description and the install description.
  description:
    "A progress bar that fills with pixel rain, one falling drop per column. Use it for a sync, an import or an upload with real progress.",
  tags: ["Progress bar", "Loader", "Pixels", "No extra packages", "Light + dark", "Mobile"],
  // When it was added (newest shows first in search and on the home page).
  added: "2026-12-24 18:55",
  // Search words for Google and AI tools (see the seo field in lib/site.ts). The visible name stays as it is.
  seo: { keyword: "pixel progress bar react", title: "Pixel Progress Bar for React" },
};
