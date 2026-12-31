import type { ItemInfo } from "@/lib/site";

export const info: ItemInfo = {
  slug: "peel-back",
  name: "Peel Back",
  group: "components",
  category: "Before and after",
  // Short line for the docs home, search and family cards.
  blurb: "A ribbed film peels off a picture from the corner.",
  // Two lines at most: the line under the page title, the meta description and the install description.
  description:
    "A ribbed film peels off a picture from the corner, before and after. Use it on a product or portfolio page, with one strong photo.",
  tags: ["Before and after", "Glass", "Paper", "3 types", "No extra packages", "Light + dark", "Mobile"],
  // The docs page's Type dropdown (next to Preview | Code). First one is the default.
  types: [
    { id: "ribbed", label: "Ribbed film" },
    { id: "frosted", label: "Frosted film" },
    { id: "print", label: "Print" },
  ],
  // When it was added (newest shows first in search and on the home page).
  added: "2026-12-31 22:40",
  // Search words for Google and AI tools (see the seo field in lib/site.ts). The visible name stays as it is.
  seo: { keyword: "image peel effect react", title: "Image Peel Reveal for React" },
};
