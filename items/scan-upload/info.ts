import type { ItemInfo } from "@/lib/site";

export const info: ItemInfo = {
  slug: "scan-upload",
  name: "Scan Upload",
  group: "components",
  category: "Upload",
  // Short line for the docs home, search and family cards.
  blurb: "Drop in an image and a glass bar scans it before it shows.",
  // Two lines at most: the line under the page title, the meta description and the install description.
  description:
    "Drop in an image and a glass bar scans its pixels up and down, then shows the picture. Use it while an AI tool or an upload is working.",
  tags: ["Upload", "Scan", "Pixels", "No extra packages", "Light + dark", "Mobile"],
  // When it was added (newest shows first in search and on the home page).
  added: "2026-12-25 14:40",
  // Search words for Google and AI tools (see the seo field in lib/site.ts). The visible name stays as it is.
  seo: { keyword: "image scan animation react", title: "Image Scan Animation for React" },
};
