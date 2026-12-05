import type { ItemInfo } from "@/lib/site";

export const info: ItemInfo = {
  slug: "frost-button",
  name: "Frost button",
  group: "buttons",
  category: "Button",
  // Short line for the docs home, search and family cards.
  blurb: "A dark button with ice on two corners that cracks further in on press.",
  // Two lines at most: the line under the page title, the meta description and the install description.
  description:
    "A dark button with frost and fine cracks on two corners that spread further in when you press it, then pull back. Use it for one main action.",
  tags: ["Button", "Ice", "Click", "Canvas", "No extra packages", "Light + dark", "Mobile"],
  // When it was added (newest shows first in search and on the home page).
  added: "2026-12-05 12:00",
  // Search words for Google and AI tools (see the seo field in lib/site.ts). The visible name stays as it is.
  seo: { keyword: "ice button react", title: "Frosted Ice Crack Button for React" },
};
