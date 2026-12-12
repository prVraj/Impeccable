import type { ItemInfo } from "@/lib/site";

export const info: ItemInfo = {
  slug: "stardust-loader",
  name: "Stardust loader",
  group: "loaders",
  category: "Progress bar",
  // Short line for the docs home, search and family cards.
  blurb: "A progress bar that turns from sky blue to violet, with stars at 100.",
  // Two lines at most: the line under the page title, the meta description and the install description.
  description:
    "A progress bar that shifts from sky blue to violet as it fills, then bursts into twinkling stars at 100. Use it for exports, uploads or setup steps.",
  tags: ["Progress bar", "Loader", "Color shift", "No extra packages", "Light + dark", "Mobile"],
  // When it was added (newest shows first in search and on the home page).
  added: "2026-12-12 11:45",
  // Search words for Google and AI tools (see the seo field in lib/site.ts). The visible name stays as it is.
  seo: { keyword: "react progress bar animation", title: "Color Progress Bar for React" },
};
