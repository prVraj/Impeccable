import type { ItemInfo } from "@/lib/site";

export const info: ItemInfo = {
  slug: "chip-trace-button",
  name: "Chip Trace button",
  group: "buttons",
  category: "Button",
  // Short line for the docs home, search and family cards.
  blurb: "A black button on a hidden circuit board: press it and a few traces draw out around it, stay while you hold, then leave fast.",
  // Two lines at most: the line under the page title, the meta description and the install description.
  description:
    "A black button on a hidden circuit board, like a chip: press it and traces draw out from your finger, fading at their ends, until you let go.",
  tags: ["Button", "Click", "Canvas", "No extra packages", "Light + dark", "Mobile"],
  // When it was added (newest shows first in search and on the home page).
  added: "2026-11-30 12:15",
  // Search words for Google and AI tools (see the seo field in lib/site.ts). The visible name stays as it is.
  seo: { keyword: "circuit board button react", title: "Circuit Glow Button for React" },
};
