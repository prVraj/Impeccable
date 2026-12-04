import { readFileSync } from "node:fs";
import type { NextConfig } from "next";

const isDev = process.env.NODE_ENV === "development";

/**
 * The live site is plain files (`output: "export"`): `pnpm build` writes every page
 * to out/ and Vercel serves them straight from its CDN, like images. Nothing runs on a
 * server and nothing goes through Vercel's ISR cache, so the free plan's
 * "ISR Reads" and "Fast Origin Transfer" stay at zero (2026-12-04).
 *
 * Plain files can't set their own headers or redirects, so those live in vercel.json,
 * which Vercel applies in front of the files. `pnpm dev` reads the same vercel.json
 * below, so local and live behave alike. Change headers and redirects there, not here.
 *
 * vercel.json's Content-Security-Policy follows the "Without Nonces" setup in the
 * Next.js CSP guide, which keeps every page static:
 * - 'unsafe-inline' for scripts: the theme script in app/layout.tsx and the small
 *   inline scripts Next.js writes into static pages.
 * - 'unsafe-inline' for styles: components set inline styles.
 * If you add anything from another site (analytics, fonts, embeds, images), add its
 * address to the matching part of that line, or the browser will block it.
 * Other headers are based on the OWASP HTTP Headers Cheat Sheet.
 */
type Rule = { source: string; headers: { key: string; value: string }[] };
type Redirect = { source: string; destination: string; permanent: boolean };
const vercel = JSON.parse(readFileSync("vercel.json", "utf8")) as { headers: Rule[]; redirects: Redirect[] };

// Vercel's "/(.*)" means every path; Next.js spells that "/:path*".
const toNext = (source: string) => (source === "/(.*)" ? "/:path*" : source);

// In `pnpm dev` only: React needs 'unsafe-eval' for its error overlay, and there's no HTTPS to upgrade to.
const forDev = (h: { key: string; value: string }) =>
  h.key === "Content-Security-Policy"
    ? { ...h, value: h.value.replace("script-src 'self' 'unsafe-inline'", "script-src 'self' 'unsafe-inline' 'unsafe-eval'").replace(/; upgrade-insecure-requests$/, "") }
    : h;

const nextConfig: NextConfig = {
  output: isDev ? undefined : "export",
  // Don't announce "Next.js" in every response.
  poweredByHeader: false,
  // Lets the docs pages read component source files at build time.
  outputFileTracingIncludes: {
    "/docs/*": ["./generated/**/*"],
  },
  // Headers and redirects for `pnpm dev`. The live site gets them from vercel.json.
  ...(isDev && {
    async headers() {
      return vercel.headers.map((r) => ({ source: toNext(r.source), headers: r.headers.map(forDev) }));
    },
    async redirects() {
      return vercel.redirects;
    },
  }),
};

export default nextConfig;
