import type { ItemInfo } from "@/lib/site";

export const info: ItemInfo = {
  slug: "satellite-gallery",
  name: "Satellite Gallery",
  group: "components",
  category: "Media",
  // Short line for the docs home, search and family cards.
  blurb: "A pile of pictures opens into a 3D orbit around the main one.",
  // Two lines at most: the line under the page title, the meta description and the install description.
  description:
    "A pile of pictures opens into a 3D orbit around the main one. Use it on an about or portfolio page with 7 to 10 tall pictures.",
  tags: ["Media", "3D", "No extra packages", "Light + dark", "Mobile"],
  // When it was added (newest shows first in search and on the home page).
  added: "2026-12-27 12:30",
  // Search words for Google and AI tools (see the seo field in lib/site.ts). The visible name stays as it is.
  seo: { keyword: "orbiting image gallery react", title: "3D Orbiting Image Gallery for React" },
};
