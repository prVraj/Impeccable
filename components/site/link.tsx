"use client";

import NextLink from "next/link";
import { useState, type ComponentProps } from "react";

/**
 * The site's link. Same as Next.js `<Link>`, with one change: it fetches the next page
 * only when someone shows they might open it (pointer over it, finger on it, or keyboard
 * focus), never just because it scrolled into view.
 *
 * Why: a plain `<Link>` downloads every page it can see. The sidebar, the /components grid,
 * the phone menu and search hold 60+ links to big docs pages, so one visit used to pull
 * down dozens of pages nobody opened. Hover is still early enough for the page to feel
 * instant (2026-12-04, see the Health check skill's "prefetch" check).
 *
 * Use this everywhere on the site instead of importing "next/link". Pass `prefetch`
 * yourself only to override it (for example `prefetch={false}` for a link that should
 * never fetch early).
 */
export default function Link({ prefetch, onMouseEnter, onTouchStart, onFocus, ...rest }: ComponentProps<typeof NextLink>) {
  const [intent, setIntent] = useState(false);
  return (
    <NextLink
      {...rest}
      // null = Next.js's normal prefetch, switched on the moment there's intent.
      prefetch={prefetch !== undefined ? prefetch : intent ? null : false}
      onMouseEnter={(e) => {
        setIntent(true);
        onMouseEnter?.(e);
      }}
      onTouchStart={(e) => {
        setIntent(true);
        onTouchStart?.(e);
      }}
      onFocus={(e) => {
        setIntent(true);
        onFocus?.(e);
      }}
    />
  );
}
