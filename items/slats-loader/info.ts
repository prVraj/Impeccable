import type { ItemInfo } from "@/lib/site";

export const info: ItemInfo = {
  slug: "slats-loader",
  name: "Slats loader",
  group: "loaders",
  category: "Progress bar",
  // Short line for the docs home, search and family cards.
  blurb: "A progress bar of slanted slats that light up and turn green.",
  // Two lines at most: the line under the page title, the meta description and the install description.
  description:
    "Slanted slats light up one by one, orange to pale yellow, then turn green when done. Use it for an upload or an export with real progress.",
  tags: ["Progress bar", "Loader", "Stripes", "No extra packages", "Light + dark", "Mobile"],
  // When it was added (newest shows first in search and on the home page).
  added: "2026-12-28 19:30",
  // Search words for Google and AI tools (see the seo field in lib/site.ts). The visible name stays as it is.
  seo: { keyword: "segmented progress bar react", title: "Segmented Progress Bar for React" },
};
