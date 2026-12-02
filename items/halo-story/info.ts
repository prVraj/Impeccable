import type { ItemInfo } from "@/lib/site";

export const info: ItemInfo = {
  slug: "halo-story",
  name: "Halo Story",
  group: "components",
  category: "Scroll story",
  // Short line for the docs home, search and family cards.
  blurb: "Pictures gather into a turning halo around your words as you scroll.",
  // Two lines at most: the line under the page title, the meta description and the install description.
  description:
    "Pictures gather into a turning halo around your words, then open into two rows as you scroll. Use it on a launch or about page with 12 to 28 photos.",
  tags: ["Scroll", "Gallery", "No extra packages", "Light + dark", "Mobile"],
  // When it was added (newest shows first in search and on the home page).
  added: "2026-12-02 11:30",
  // Search words for Google and AI tools (see the seo field in lib/site.ts). The visible name stays as it is.
  seo: { keyword: "react scroll animation gallery", title: "Scroll Image Animation for React" },
};
