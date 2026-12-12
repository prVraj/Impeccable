import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { PROMPTS } from "@/generated/items/prompts";

/**
 * /prompts/<slug>.install.txt and /prompts/<slug>.blend.txt: an item's whole Install or Blend
 * prompt as plain text, written once at build time as plain files.
 *
 * Why it's separate (2026-12-11): each prompt carries the full component source, so the two
 * prompts were the biggest text on every docs page and rode along with each page view, though
 * most visitors never copy one. The page now shows only a short look at each prompt, and Copy
 * fetches this file (components/site/prompt-tab.tsx).
 */
export const dynamic = "force-static";
export const dynamicParams = false;

const KINDS = ["install", "blend"] as const;

export function generateStaticParams() {
  return Object.keys(PROMPTS).flatMap((slug) => KINDS.map((kind) => ({ file: `${slug}.${kind}.txt` })));
}

export async function GET(_req: Request, { params }: { params: Promise<{ file: string }> }) {
  const { file } = await params;
  const [, slug, kind] = /^(.+)\.(install|blend)\.txt$/.exec(file) ?? [];
  const load = slug ? PROMPTS[slug] : undefined;
  if (!load) return new Response("Not found", { status: 404 });
  const [prompts, ts] = await Promise.all([load(), readFile(join(process.cwd(), `items/${slug}/${slug}.tsx`), "utf8")]);
  const text = kind === "install" ? prompts.installPrompt(ts) : prompts.blendPrompt(ts);
  return new Response(text, { headers: { "Content-Type": "text/plain; charset=utf-8" } });
}
