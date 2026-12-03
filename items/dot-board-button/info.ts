import type { ItemInfo } from "@/lib/site";

export const info: ItemInfo = {
  slug: "dot-board-button",
  name: "Dot Board button",
  group: "buttons",
  category: "Button",
  // Short line for the docs home, search and family cards.
  blurb: "A framed button that spells its label in bright dots on dim ones.",
  // Two lines at most: the line under the page title, the meta description and the install description.
  description:
    "A framed button that spells its label in bright dots on a board of dim ones, with a solid square on each corner. Use it for one main action.",
  tags: ["Button", "Dot matrix", "Hover", "Click", "No extra packages", "Light + dark", "Mobile"],
  // When it was added (newest shows first in search and on the home page).
  added: "2026-12-03 16:00",
  // Search words for Google and AI tools (see the seo field in lib/site.ts). The visible name stays as it is.
  seo: { keyword: "dot matrix button react", title: "Dot Matrix LED Button for React" },
};
