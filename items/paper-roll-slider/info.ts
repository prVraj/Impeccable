import type { ItemInfo } from "@/lib/site";

export const info: ItemInfo = {
  slug: "paper-roll-slider",
  name: "Paper Roll Slider",
  group: "components",
  category: "Before and after",
  // Short line for the docs home, search and family cards.
  blurb: "A sheet of paper rolls up to show the picture under it.",
  // Two lines at most: the line under the page title, the meta description and the install description.
  description:
    "A sheet of paper rolls up to show the picture under it, before and after. Use it on a case study, with two pictures that line up.",
  tags: ["Before and after", "Paper", "2 types", "No extra packages", "Light + dark", "Mobile"],
  // The docs page's Type dropdown (next to Preview | Code). First one is the default.
  types: [
    { id: "stay", label: "Stay" },
    { id: "spring-back", label: "Spring back" },
  ],
  // When it was added (newest shows first in search and on the home page).
  added: "2026-12-29 23:20",
  // Search words for Google and AI tools (see the seo field in lib/site.ts). The visible name stays as it is.
  seo: { keyword: "before after slider react", title: "Before After Slider for React" },
};
