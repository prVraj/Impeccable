import type { ItemInfo } from "@/lib/site";

export const info: ItemInfo = {
  slug: "liquid-loader",
  name: "Liquid loader",
  group: "loaders",
  category: "Progress bar",
  // Short line for the docs home, search and family cards.
  blurb: "A progress bar that fills with liquid and a bright, rolling edge.",
  // Two lines at most: the line under the page title, the meta description and the install description.
  description:
    "A progress bar that fills with blue liquid behind a bright, rolling edge. Use it for an upload, a download or a sync with real progress.",
  tags: ["Progress bar", "Loader", "Liquid", "No extra packages", "Light + dark", "Mobile"],
  // When it was added (newest shows first in search and on the home page).
  added: "2026-12-24 18:50",
  // Search words for Google and AI tools (see the seo field in lib/site.ts). The visible name stays as it is.
  seo: { keyword: "liquid progress bar react", title: "Liquid Progress Bar for React" },
};
