import type { ItemInfo } from "@/lib/site";

export const info: ItemInfo = {
  slug: "emoji-hero",
  name: "Emoji Hero",
  group: "sections",
  family: "hero-sections",
  category: "Hero section",
  // Short line for the docs home, search and family cards.
  blurb: "A headline whose letters turn into emojis or your pictures.",
  // Two lines at most: the line under the page title, the meta description and the install description.
  description:
    "A hero headline whose letters turn into emojis or your own pictures, one by one as it loads and under the pointer. Use it on a playful landing page.",
  tags: ["Hero section", "No extra packages", "Light + dark", "Mobile"],
  // When it was added (newest shows first in search and on the home page).
  added: "2026-12-11 19:30",
  // Search words for Google and AI tools (see the seo field in lib/site.ts). The visible name stays as it is.
  seo: { keyword: "emoji hero section react", title: "Animated Emoji Hero Section for React" },
  // Its types, default first: the Type dropdown next to Preview | Code switches the live preview between them.
  types: [
    { id: "emoji", label: "Emoji" },
    { id: "images", label: "Images" },
  ],
};
