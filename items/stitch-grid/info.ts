import type { ItemInfo } from "@/lib/site";

export const info: ItemInfo = {
  slug: "stitch-grid",
  name: "Stitch Grid",
  group: "backgrounds",
  category: "Background",
  // Short line for the docs home, search and family cards.
  blurb: "Faint dashed squares that fade from the top, or cover it all.",
  // Two lines at most: the line under the page title, the meta description and the install description.
  description:
    "Faint squares drawn in thin dashed lines, clear at the top and fading out below. Use it behind a calm hero or a whole page with one headline.",
  tags: ["Background", "No extra packages", "Light + dark", "Mobile"],
  // When it was added (newest shows first in search and on the home page).
  added: "2026-11-30 13:00",
  // Search words for Google and AI tools (see the seo field in lib/site.ts). The visible name stays as it is.
  seo: { keyword: "dashed grid background react", title: "Dashed Grid Background for React" },
  // Its types, default first: the Type dropdown next to Preview | Code switches the live preview between them.
  types: [
    { id: "fade", label: "Fade" },
    { id: "full", label: "Full" },
  ],
};
