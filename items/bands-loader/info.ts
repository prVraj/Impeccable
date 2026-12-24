import type { ItemInfo } from "@/lib/site";

export const info: ItemInfo = {
  slug: "bands-loader",
  name: "Bands loader",
  group: "loaders",
  category: "Progress bar",
  // Short line for the docs home, search and family cards.
  blurb: "A progress bar that fills with stepped bands of blue light.",
  // Two lines at most: the line under the page title, the meta description and the install description.
  description:
    "A progress bar that fills with bands of light, each with its own reach. Use it for a build, a deploy or an export with real progress.",
  tags: ["Progress bar", "Loader", "Stripes", "No extra packages", "Light + dark", "Mobile"],
  // When it was added (newest shows first in search and on the home page).
  added: "2026-12-24 18:54",
  // Search words for Google and AI tools (see the seo field in lib/site.ts). The visible name stays as it is.
  seo: { keyword: "striped progress bar react", title: "Striped Progress Bar for React" },
};
