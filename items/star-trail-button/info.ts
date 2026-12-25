import type { ItemInfo } from "@/lib/site";

export const info: ItemInfo = {
  slug: "star-trail-button",
  name: "Star Trail button",
  group: "buttons",
  category: "Button",
  // Short line for the docs home, search and family cards.
  blurb: "Faint stars turn behind the label and light up from your pointer.",
  // Two lines at most: the line under the page title, the meta description and the install description.
  description:
    "Faint stars turn slowly behind the label and light up from your pointer. Use it on the one button that opens something new, like Explore.",
  tags: ["Button", "Stars", "Pointer", "No extra packages", "Light + dark", "Mobile"],
  // When it was added (newest shows first in search and on the home page).
  added: "2026-12-25 14:14",
  // Search words for Google and AI tools (see the seo field in lib/site.ts). The visible name stays as it is.
  seo: { keyword: "star button react", title: "Star Trail Hover Button for React" },
};
