import type { ItemInfo } from "@/lib/site";

export const info: ItemInfo = {
  slug: "section-rail",
  name: "Section Rail",
  group: "components",
  category: "Scroll index",
  // Short line for the docs home, search and family cards.
  blurb: "Section names rise from a small list into the section's big title.",
  // Two lines at most: the line under the page title, the meta description and the install description.
  description:
    "Each section's name rises from a small list and grows into a big title as it reaches the top. Use it on a long page with 4 to 6 sections.",
  tags: ["Scroll", "Navigation", "No extra packages", "Light + dark", "Mobile"],
  // When it was added (newest shows first in search and on the home page).
  added: "2026-11-30 20:30",
  // Search words for Google and AI tools (see the seo field in lib/site.ts). The visible name stays as it is.
  seo: { keyword: "react scroll section indicator", title: "Scroll Section Indicator for React" },
};
