import type { ItemInfo } from "@/lib/site";

export const info: ItemInfo = {
  slug: "lodestone-button",
  name: "Lodestone button",
  group: "buttons",
  category: "Button",
  // Short line for the docs home, search and family cards.
  blurb: "A button outlined in iron filings that answer your pointer like a magnet.",
  // Two lines at most: the line under the page title, the meta description and the install description.
  description:
    "A button drawn in iron filings that part round your pointer and rush in on a press. Use it for Create or Add, with quiet space round it.",
  tags: ["Button", "Particles", "Pointer", "No extra packages", "Light + dark", "Mobile"],
  // When it was added (newest shows first in search and on the home page).
  added: "2026-12-25 14:12",
  // Search words for Google and AI tools (see the seo field in lib/site.ts). The visible name stays as it is.
  seo: { keyword: "particle button react", title: "Magnetic Particle Button for React" },
};
