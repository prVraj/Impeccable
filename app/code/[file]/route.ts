import { access, readFile } from "node:fs/promises";
import { join } from "node:path";
import { COMPONENTS } from "@/lib/site";
import { highlight } from "@/lib/highlight";

/**
 * /code/<slug>.tsx.json and /code/<slug>.jsx.json: one component file, colored, for the
 * Code tab on its docs page ({ html, code }). Written once at build time as plain files.
 *
 * Why it's separate (2026-12-04): the colored source was over half of every docs page,
 * and it rode along with each page view and each link prefetch, though most visitors
 * never open Code. Now the Code tab fetches it only when opened (components/site/tabs.tsx).
 */
export const dynamic = "force-static";
export const dynamicParams = false;

const SOURCES = {
  tsx: (slug: string) => `items/${slug}/${slug}.tsx`,
  jsx: (slug: string) => `generated/js/${slug}/${slug}.jsx`,
} as const;

export async function generateStaticParams() {
  const root = process.cwd();
  const out: { file: string }[] = [];
  // Pro code never becomes a public file: scripts/pro-files.mjs writes it under /pro instead.
  for (const { slug } of COMPONENTS.filter((c) => !c.pro)) {
    for (const [lang, path] of Object.entries(SOURCES)) {
      const ok = await access(join(root, path(slug))).then(
        () => true,
        () => false,
      );
      if (ok) out.push({ file: `${slug}.${lang}.json` });
    }
  }
  return out;
}

export async function GET(_req: Request, { params }: { params: Promise<{ file: string }> }) {
  const { file } = await params;
  const [, slug, lang] = /^(.+)\.(tsx|jsx)\.json$/.exec(file) ?? [];
  if (!slug || !(lang in SOURCES)) return new Response("Not found", { status: 404 });
  const code = await readFile(join(process.cwd(), SOURCES[lang as keyof typeof SOURCES](slug)), "utf8");
  return Response.json({ html: await highlight(code, lang), code });
}
