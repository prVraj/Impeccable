import type { ItemInfo } from "@/lib/site";

export const info: ItemInfo = {
  slug: "meteor-stripes",
  name: "Meteor Stripes",
  group: "backgrounds",
  category: "Background",
  // Short line for the docs home, search and family cards.
  blurb: "Faint diagonal stripes with tiny shooting stars along the lines.",
  // Two lines at most: the line under the page title, the meta description and the install description.
  description:
    "Faint diagonal stripes where tiny shooting stars slide down the lines in short showers. Put it behind a calm hero with one headline and one button.",
  tags: ["Background", "No extra packages", "Light + dark", "Mobile"],
  // When it was added (newest shows first in search and on the home page).
  added: "2026-11-30 12:10",
  // Search words for Google and AI tools (see the seo field in lib/site.ts). The visible name stays as it is.
  seo: { keyword: "diagonal lines background react", title: "Diagonal Lines Background for React" },
  // Its types, default first: the Type dropdown next to Preview | Code switches the live preview between them.
  types: [
    { id: "down", label: "Falling" },
    { id: "up", label: "Rising" },
  ],
};
