import type { ItemInfo } from "@/lib/site";

export const info: ItemInfo = {
  slug: "loupe-grid",
  name: "Loupe Grid",
  group: "backgrounds",
  category: "Background",
  // Short line for the docs home, search and family cards.
  blurb: "A faint grid whose marks swell, brighten and glow under the pointer.",
  // Two lines at most: the line under the page title, the meta description and the install description.
  description:
    "A faint grid background whose marks swell, brighten and glow under your pointer. Use it behind a hero or sign-up section with one short headline.",
  tags: ["Background", "No extra packages", "Light + dark", "Mobile"],
  // When it was added (newest shows first in search and on the home page).
  added: "2026-11-16 23:10",
  // Search words for Google and AI tools (see the seo field in lib/site.ts). The visible name stays as it is.
  seo: { keyword: "interactive grid background react", title: "Interactive Grid Background for React" },
  // Its types, default first: the Type dropdown next to Preview | Code switches the live preview between them.
  types: [
    { id: "plus", label: "Plus" },
    { id: "plus-lines", label: "Plus and lines" },
    { id: "dots", label: "Dots" },
    { id: "dots-lines", label: "Dots and lines" },
  ],
};
