import type { ItemInfo } from "@/lib/site";

export const info: ItemInfo = {
  slug: "burning-toast",
  name: "Burning toast",
  group: "components",
  category: "Feedback",
  // Short line for the docs home, search and family cards.
  blurb: "Toasts that stack at the bottom and burn away when they close.",
  // Two lines at most: the line under the page title, the meta description and the install description.
  description:
    "Toasts that stack at the bottom of the screen and burn away when they close. Use it in apps and dashboards after a save or send, one short line each.",
  tags: ["Feedback", "WebGL", "No extra packages", "Light + dark", "Mobile"],
  // When it was added (newest shows first in search and on the home page).
  added: "2026-11-12 14:30",
  // Search words for Google and AI tools (see the seo field in lib/site.ts). The visible name stays as it is.
  seo: { keyword: "toast notification react", title: "Toast Notifications for React" },
  // Its types, default first: the Type dropdown next to Preview | Code switches the live preview between them.
  types: [
    { id: "default", label: "Default" },
    { id: "success", label: "Success" },
    { id: "info", label: "Info" },
    { id: "warning", label: "Warning" },
    { id: "error", label: "Error" },
  ],
};
