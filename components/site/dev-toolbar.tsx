"use client";

import { useEffect, useState, type ComponentType } from "react";

/**
 * The note-taking toolbar for AI agents (bottom right), only while running `pnpm dev`.
 * The check sits around the import itself, so `pnpm build` drops the toolbar's code entirely
 * (importing it straight into app/layout.tsx put ~450 KB on every live page, 2026-12-06).
 * It stays local: never on the live site.
 */
export function DevToolbar() {
  const [Toolbar, setToolbar] = useState<ComponentType | null>(null);
  useEffect(() => {
    if (process.env.NODE_ENV !== "development") return;
    import("agentation").then((m) => setToolbar(() => m.Agentation));
  }, []);
  return Toolbar ? <Toolbar /> : null;
}
