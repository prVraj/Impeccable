# Weight and hosting bill

Read this at step 9. A site can pass every other step and still get paused by its host: free plans meter requests and bytes, and a docs site with a big sidebar can spend a month's allowance in a few days. Check how pages are served, what each page view downloads, and what it fetches without being asked.

## How the host counts

Words from the usage page, in plain terms:

| Meter | What it counts | What makes it grow |
| --- | --- | --- |
| CDN requests | Every file a visitor's browser asks for | Pages, scripts, images, and every prefetch |
| Fast Data Transfer | Bytes sent from the CDN to visitors | Page weight times visits |
| ISR reads | Bytes the CDN pulls from the host's page cache when its own copy is missing, in 8 KB units of uncompressed data | Pages served through the page cache, their size, prefetches, cold caches after each deploy and in each region |
| Fast Origin Transfer | Bytes moved from the host's origin (functions, page cache) to the CDN | Same as ISR reads, plus any server code |

Two things follow:
- On Vercel, a Next.js site built the normal way serves even fully static pages (`○` in the build output) through the page cache. Each CDN miss on a 1 MB page costs about 125 read units. Plain files (`output: "export"`) never touch it.
- Prefetching multiplies everything: a page that shows 40 links can download 40 other pages in the background on each visit, for every visitor and every crawler.

## The checks

1. **How pages are served.** If the site has no server code (no API routes that read the request, no `cookies()` or `headers()`, no form posting to its own server, no middleware or proxy), it should be plain files. Next.js: `output: "export"` in `next.config`, with headers and redirects moved to the host's config (`vercel.json`, `netlify.toml`, `_headers`), since plain files can't set them. Vite and Astro build plain files already.
   Evidence on Vercel: `npx vercel build`, then `find .vercel/output/functions -name "*.prerender-config.json" | wc -l` prints 0 (or the folder doesn't exist).
   Why: a static site that runs through the page cache pays for reads it never needed.
2. **Nothing re-renders a page that never changes.** Search pages and layouts for `revalidate`, `dynamic = "force-dynamic"`, `fetch(` with `next: { revalidate`, `cookies()`, `headers()`, `new Date()` and `Math.random()` used while rendering. Each one is either needed (say why) or removed.
3. **Links fetch only on intent.** Lists of links (sidebar, menus, card grids, search results, footer) must not prefetch every page they show. Use one link wrapper that turns prefetch on when the pointer enters, a finger touches or the keyboard focuses the link, and use it everywhere instead of the framework's link.
   Evidence: open a page with the most links on the built site, scroll to the bottom, and count requests with `_rsc=` in the address (or an `rsc: 1` header). Target: 0 before any hover.
4. **Pages carry only what they show.** List the five heaviest built pages: `ls -lS out/**/*.html | head -5` (or `.next/server/app`). Flag any page over 500 KB of HTML. Then look inside the heaviest page's data payload (the `.txt` or `.rsc` file next to it) for long strings: lines like `5b:T5d4a,` start a text block of that many bytes (hex). Usual culprits:
   - colored source code or long files inside a tab most visitors never open: write them to a static JSON file at build time and fetch it when the tab opens;
   - the same text sent twice, once to show and once for a Copy button: copy from the text on the page instead;
   - big lists or data passed to a client component that only needs a few fields.
   Why: the page's data payload is downloaded again by every prefetch, so its weight counts many times.
5. **Crawlers.** `robots.txt` is a choice the person made. Don't change it; if the usage spike lines up with a crawler in the host's logs, name it in the handover.

## Fixes that stay safe

- Change how data loads, never how the page looks. A tab that loads on open keeps its height while loading, so nothing below jumps.
- Hover is early enough: a prefetch that starts on hover or touch still makes the page feel instant.
- After moving headers to the host's config, check them on the built site (step 6's console line) and in the host's preview deploy.

## In the handover

One line under Checked: how pages are served (plain files, or page cache and why), prefetch requests on the busiest page before hover, and the heaviest page's size. Before and after numbers when this work changed them.
