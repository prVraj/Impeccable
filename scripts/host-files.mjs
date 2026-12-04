// Runs after `next build`. Writes out/_headers and out/_redirects from vercel.json, so the same
// headers and redirects work on Cloudflare (which reads those two files) as on Vercel (which reads
// vercel.json). vercel.json stays the one place to change them. Cloudflare never serves these two
// files to visitors; on Vercel they're two harmless text files.

import { readFileSync, writeFileSync } from "node:fs";

const vercel = JSON.parse(readFileSync("vercel.json", "utf8"));

// Vercel's "/(.*)" means every path; Cloudflare spells that "/*".
const path = (source) => (source === "/(.*)" ? "/*" : source);

const headers = vercel.headers
  .map((r) => [path(r.source), ...r.headers.map((h) => `  ${h.key}: ${h.value}`)].join("\n"))
  .join("\n\n");
const redirects = vercel.redirects.map((r) => `${r.source} ${r.destination} ${r.permanent ? 308 : 307}`).join("\n");

writeFileSync("out/_headers", headers + "\n");
writeFileSync("out/_redirects", redirects + "\n");
console.log("host-files: wrote out/_headers and out/_redirects from vercel.json");
