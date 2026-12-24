import type { ItemInfo } from "@/lib/site";

export const info: ItemInfo = {
  slug: "diamond-loader",
  name: "Diamond loader",
  group: "loaders",
  category: "Progress bar",
  // Short line for the docs home, search and family cards.
  blurb: "A progress bar where tiny diamonds turn into a checkerboard.",
  // Two lines at most: the line under the page title, the meta description and the install description.
  description:
    "A progress bar where tiny diamonds turn and grow into a checkerboard. Use it for a setup, a game or any playful wait with real progress.",
  tags: ["Progress bar", "Loader", "Checkerboard", "No extra packages", "Light + dark", "Mobile"],
  // When it was added (newest shows first in search and on the home page).
  added: "2026-12-24 18:52",
  // Search words for Google and AI tools (see the seo field in lib/site.ts). The visible name stays as it is.
  seo: { keyword: "checkered progress bar react", title: "Checkered Progress Bar for React" },
};
