// Runs after `next build`. Writes out/_headers and out/_redirects from vercel.json, so the same
// headers and redirects work on Cloudflare (which reads those two files) as on Vercel (which reads
// vercel.json). vercel.json stays the one place to change them. Cloudflare never serves these two
// files to visitors; on Vercel they're two harmless text files.

import { readFileSync, readdirSync, writeFileSync } from "node:fs";

const vercel = JSON.parse(readFileSync("vercel.json", "utf8"));

// Vercel's "/(.*)" means every path; Cloudflare spells that "/*" (and "/code/(.*)" as "/code/*").
// The /code, /prompts and /r rules say "don't index": those are the data files item pages load. Search
// Console listed 164 of them as crawled but not indexed (2026-12-28); the pages that show them are what
// should rank.
const path = (source) => source.replace(/\/\(\.\*\)$/, "/*");

// `pnpm dev:pro` serves the test build from http://localhost, where there is no https to switch to. Safari
// would still ask for every style and script over https and show a bare page, so only that build leaves the
// rule out (2026-12-23).
const LOCAL = process.env.NEXT_PUBLIC_PAYMENTS === "test" && /^http:\/\/localhost(:|$)/.test(process.env.NEXT_PUBLIC_SITE ?? "");
const value = (h) => (LOCAL && h.key === "Content-Security-Policy" ? h.value.replace(/; upgrade-insecure-requests$/, "") : h.value);

const headers = vercel.headers
  .map((r) => [path(r.source), ...r.headers.map((h) => `  ${h.key}: ${value(h)}`)].join("\n"))
  .join("\n\n");

// Cloudflare can't read a pattern like "/components/:slug((?!__next)[^/]+)", and a plain
// "/components/:slug" would also catch /components/__next._tree.txt (the data the site loads when
// you click "Browse components") and send the Introduction page's data instead (2026-12-06).
// So the old /components/<item> addresses become one plain line per item page that exists.
const DOC_PAGES = readdirSync("out/docs").filter((f) => f.endsWith(".html")).map((f) => f.slice(0, -5));
const toLines = (r) => {
  const code = r.permanent ? 308 : 307;
  if (!r.source.includes("(")) return [`${r.source} ${r.destination} ${code}`];
  if (r.source.startsWith("/components/:slug(") && r.destination === "/docs/:slug")
    return DOC_PAGES.map((slug) => `/components/${slug} /docs/${slug} ${code}`);
  throw new Error(`host-files: Cloudflare can't read the redirect pattern "${r.source}". Add a rule for it here.`);
};
const redirects = vercel.redirects.flatMap(toLines).join("\n");

writeFileSync("out/_headers", headers + "\n");
writeFileSync("out/_redirects", redirects + "\n");
console.log("host-files: wrote out/_headers and out/_redirects from vercel.json");
