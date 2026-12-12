import type { ItemInfo } from "@/lib/site";

export const info: ItemInfo = {
  slug: "burning-glass",
  name: "Burning Glass",
  group: "backgrounds",
  category: "Background",
  // Short line for the docs home, search and family cards.
  blurb: "A wall of frosted glass tiles with a slow liquid fire floating behind it, in one calm loop.",
  // Two lines at most: the line under the page title, the meta description and the install description.
  description:
    "Frosted glass tiles over a slow liquid fire. A ring opens, melts into liquid that the glass bends and reflects, then gathers back, in one calm loop.",
  tags: ["Background", "WebGL shader", "No extra packages", "Light + dark", "Mobile"],
  // When it was added (newest shows first in search and on the home page).
  added: "2026-12-11 13:30",
  // Search words for Google and AI tools (see the seo field in lib/site.ts). The visible name stays as it is.
  seo: { keyword: "glass shader background react", title: "Glass Shader Background for React" },
};
