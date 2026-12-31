// Reads items/list.ts and every items/<name>/ folder, checks that each item has
// all its pieces, and writes the files the site reads them from:
//   generated/items/*.ts      (info, iMac channels, family thumbnails)
//   app/docs/<name>/page.tsx  (a tiny page file per item; kept out of git)
//   registry.json             (the install list for `pnpm registry:build`)
// It runs before `pnpm dev` and `pnpm build`. A missing piece stops it with a
// plain message. Run it alone with `node scripts/items.mjs`.
import { existsSync, readFileSync, readdirSync, writeFileSync, mkdirSync, rmSync, statSync } from "node:fs";
import { join } from "node:path";

const ITEMS = "items";
// The live address. Keep it the same as SITE.url in lib/seo.ts.
const SITE = "https://impeccable-ui.com";
const errors = [];
const warnings = [];
const read = (p) => readFileSync(p, "utf8");
const has = (slug, file) => existsSync(join(ITEMS, slug, file));

// 1. The list.
const listSrc = read(join(ITEMS, "list.ts"));
const order = [...listSrc.slice(listSrc.indexOf("[")).matchAll(/^\s*"([a-z0-9-]+)",?/gm)].map((m) => m[1]);
const folders = readdirSync(ITEMS).filter((f) => !f.startsWith("_") && statSync(join(ITEMS, f)).isDirectory());

for (const f of folders) if (!order.includes(f)) errors.push(`items/${f}/ is not in items/list.ts. Add "${f}" to the list (or remove the folder).`);
// Pro items (lib/pro.ts) are missing from the public copy of the repo, so there they are simply skipped.
const proSrc = existsSync("lib/pro.ts") ? read("lib/pro.ts") : "";
const proList = [...(proSrc.match(/PRO_ITEMS[^=]*=\s*\[([^\]]*)\]/)?.[1] ?? "").matchAll(/"([a-z0-9-]+)"/g)].map((m) => m[1]);
for (const s of order) if (!folders.includes(s) && !proList.includes(s)) errors.push(`items/list.ts names "${s}", but there is no items/${s}/ folder.`);
for (const s of proList) if (!order.includes(s)) errors.push(`lib/pro.ts lists "${s}" as Pro, but it is not in items/list.ts.`);
const dupes = order.filter((s, i) => order.indexOf(s) !== i);
for (const s of dupes) errors.push(`"${s}" is in items/list.ts twice.`);

// 2. Each item's info.ts (read as text: a few simple fields).
const field = (src, name) => src.match(new RegExp(`^\\s*${name}:\\s*\\n?\\s*"((?:[^"\\\\]|\\\\.)*)"`, "m"))?.[1];
const items = [];
for (const slug of order.filter((s) => folders.includes(s))) {
  if (!has(slug, "info.ts")) {
    errors.push(`${slug}: info.ts is missing (name, group, blurb, description, date added).`);
    continue;
  }
  const src = read(join(ITEMS, slug, "info.ts"));
  const it = {
    slug,
    infoSlug: field(src, "slug"),
    name: field(src, "name"),
    group: field(src, "group"),
    kind: field(src, "kind"),
    family: field(src, "family"),
    blurb: field(src, "blurb"),
    description: field(src, "description"),
    added: field(src, "added"),
    updated: field(src, "updated"),
    pro: /^\s*pro:\s*true\b/m.test(src),
  };
  items.push(it);
  const where = `items/${slug}/info.ts`;
  if (it.pro !== proList.includes(slug)) errors.push(it.pro ? `${where}: "pro: true", but "${slug}" is missing from PRO_ITEMS in lib/pro.ts. Add it there.` : `lib/pro.ts lists "${slug}" as Pro, but ${where} has no "pro: true".`);
  if (it.infoSlug !== slug) errors.push(`${where}: slug is "${it.infoSlug}", but the folder is "${slug}". They must match.`);
  for (const k of ["name", "group", "blurb", "description", "added"]) if (!it[k]) errors.push(`${where}: "${k}" is missing.`);
  if (it.name?.includes("-")) errors.push(`${where}: name "${it.name}" has a dash. Write it in plain words with spaces, like "Price slider" (the dash belongs only in the slug).`);
  if (it.group && !["components", "intentional", "buttons", "loaders", "backgrounds", "sections", "skills", "animations", "interactions"].includes(it.group))
    errors.push(`${where}: group must be components, intentional, buttons, loaders, backgrounds, sections, skills, animations or interactions (it is "${it.group}").`);
  if (it.group === "interactions" && !it.pro)
    errors.push(`${where}: every item in the Interactions group is Pro (the user's rule, 2026-12-31). Add "pro: true" and follow "A Pro item" in docs/ADDING-AN-ITEM.md.`);
  if (it.group === "intentional" && !/^\s*logic:\s*\[/m.test(src))
    errors.push(`${where}: items in the Intentional group list their rules in a "logic" field (the Logic section on their page).`);
  if (it.added && !/^\d{4}-\d{2}-\d{2} \d{2}:\d{2}$/.test(it.added))
    errors.push(`${where}: added must look like "2026-11-12 14:30" (it is "${it.added}").`);
  if (it.updated && !/^\d{4}-\d{2}-\d{2} \d{2}:\d{2}$/.test(it.updated))
    errors.push(`${where}: updated must look like "2026-11-24 12:30" (it is "${it.updated}").`);
  if (it.updated && it.added && it.updated <= it.added)
    errors.push(`${where}: updated ("${it.updated}") must be later than added ("${it.added}").`);
  if (it.description && it.description.length > 150)
    warnings.push(`${where}: the description is ${it.description.length} characters; keep it to 150 or fewer (two lines), per the descriptions skill.`);
}

// 3. The pieces each kind of item needs.
const isFamily = (it) => it.kind === "family";
const isSkill = (it) => it.group === "skills";
const ships = (it) => !isFamily(it) && !isSkill(it); // has a component people install
for (const it of items) {
  const s = it.slug;
  const need = (file, why) => !has(s, file) && errors.push(`${s}: ${file} is missing (${why}).`);
  need("docs.tsx", "its docs page");
  if (ships(it)) {
    need(`${s}.tsx`, "the component people install");
    need("demo.tsx", "the live preview on its docs page");
    need("tv.tsx", "its channel on the home iMac; without it the TV goes blank");
    need("prompts.ts", "its Install and Blend prompts");
    if (has(s, "prompts.ts")) {
      const p = read(join(ITEMS, s, "prompts.ts"));
      for (const fn of ["installPrompt", "blendPrompt"])
        if (!new RegExp(`export function ${fn}\\(`).test(p)) errors.push(`${s}: prompts.ts must export ${fn}().`);
    }
    if (it.pro) {
      // Pro code is served from /pro only, so nothing of it may sit in or point at the public places.
      if (existsSync(join("public/r", `${s}.json`))) errors.push(`public/r/${s}.json: ${s} is Pro, so its install file can't be public. Delete it.`);
      if (has(s, "docs.tsx") && /["'`](https:\/\/impeccable-ui\.com)?\/(code|prompts|r)\//.test(read(join(ITEMS, s, "docs.tsx"))))
        errors.push(`items/${s}/docs.tsx: ${s} is Pro, so its code addresses start with /pro (like "/pro/code/${s}.tsx.json").`);
      if (has(s, "prompts.ts") && /impeccable-ui\.com\/r\//.test(read(join(ITEMS, s, "prompts.ts"))))
        errors.push(`items/${s}/prompts.ts: ${s} is Pro and has no install file, so its prompts can't point at ${SITE}/r/. Leave out the "Fastest path" part.`);
    } else if (!existsSync(join("public/r", `${s}.json`)))
      warnings.push(`${s}: no install file yet. Run \`pnpm registry:build\` so ${SITE}/r/${s}.json works.`);
    if (!["light", "dark"].every((t) => existsSync(join("public/previews", `${s}-${t}.webp`))))
      warnings.push(`${s}: no still picture for /components yet (its card plays live until then). With the site running, run \`node scripts/previews.mjs\`.`);
  }
  // Types: an item with a Types section lists them in info.ts, and its Showcase gets them,
  // so its docs page shows the Type dropdown next to Preview | Code.
  if (ships(it) && has(s, "docs.tsx")) {
    const docs = read(join(ITEMS, s, "docs.tsx"));
    const listed = /^\s*types:\s*\[/m.test(read(join(ITEMS, s, "info.ts")));
    if (/<DocSection\s+id="types"/.test(docs) && !listed)
      errors.push(`items/${s}/info.ts: it has a Types section, so list its types, default first, like types: [{ id: "fade", label: "Fade" }, { id: "full", label: "Full" }]. The Type dropdown next to Preview | Code reads them.`);
    if (listed && !/types=\{info\.types\}/.test(docs))
      errors.push(`items/${s}/docs.tsx: pass types={info.types} to <Showcase>, so the Type dropdown shows, and let the main demo take a \`type\` prop.`);
  }
  if (isSkill(it) && has(s, "prompts.ts")) errors.push(`${s}: skills have no prompts; remove prompts.ts.`);
  if (it.family) {
    const fam = items.find((f) => f.slug === it.family);
    if (!fam || !isFamily(fam)) errors.push(`${s}: family "${it.family}" is not a family page in items/list.ts.`);
    if (has(s, "demo.tsx") && !/export function Thumb\(/.test(read(join(ITEMS, s, "demo.tsx"))))
      errors.push(`${s}: demo.tsx must export Thumb(), the card picture on the ${it.family} page.`);
  }
  if (isFamily(it) && !items.some((m) => m.family === s)) warnings.push(`${s}: this family page has no members yet.`);
  if (!existsSync("README.md") || !read("README.md").includes(`/docs/${s})`))
    warnings.push(`${s}: README.md doesn't link to /docs/${s} yet. Add it to the table for its group.`);
}

for (const w of warnings) console.warn(`items: note: ${w}`);
if (errors.length) {
  console.error(`\nitems: ${errors.length} problem${errors.length > 1 ? "s" : ""} to fix first:\n`);
  for (const e of errors) console.error(`  - ${e}`);
  console.error("\nSee docs/ADDING-AN-ITEM.md.\n");
  process.exit(1);
}

// 4. Write the generated files.
const OUT = "generated/items";
mkdirSync(OUT, { recursive: true });
const HEAD = "// Written by scripts/items.mjs from items/. Don't edit: it is rewritten on every dev and build.\n";
const id = (slug) => slug.replace(/[^a-z0-9]+(.)/g, (_, c) => c.toUpperCase());
const write = (file, text) => {
  const path = join(OUT, file);
  if (!existsSync(path) || read(path) !== text) writeFileSync(path, text);
};

write(
  "info.ts",
  HEAD +
    'import type { ItemInfo } from "@/lib/site";\n' +
    items.map((i) => `import { info as ${id(i.slug)} } from "@/items/${i.slug}/info";`).join("\n") +
    "\n\nexport const INFO: Record<string, ItemInfo> = {\n" +
    items.map((i) => `  "${i.slug}": ${id(i.slug)},`).join("\n") +
    "\n};\n",
);

// One small page file per item, so each docs page only loads its own demo.
// They are rebuilt every time and kept out of git (see .gitignore).
const ROUTE_MARK = "// Written by scripts/items.mjs";
for (const i of items) {
  const dir = join("app/docs", i.slug);
  const file = join(dir, "page.tsx");
  if (existsSync(file) && !read(file).startsWith(ROUTE_MARK)) {
    console.error(`items: app/docs/${i.slug}/page.tsx was written by hand. Move its content to items/${i.slug}/docs.tsx, then delete it.`);
    process.exit(1);
  }
  mkdirSync(dir, { recursive: true });
  const text =
    `${ROUTE_MARK} for /docs/${i.slug}. Don't edit: the page is items/${i.slug}/docs.tsx.\n` +
    `import Docs from "@/items/${i.slug}/docs";\n` +
    `import { info } from "@/items/${i.slug}/info";\n` +
    `import { itemMetadata } from "@/lib/site";\n` +
    `import { ItemJsonLd } from "@/components/site/json-ld";\n\n` +
    `export const metadata = itemMetadata(info);\n\n` +
    `export default function Page() {\n  return (\n    <>\n      <ItemJsonLd info={info} />\n      <Docs info={info} />\n    </>\n  );\n}\n`;
  if (!existsSync(file) || read(file) !== text) writeFileSync(file, text);
}
// Remove pages of items that left the list.
for (const d of readdirSync("app/docs")) {
  const file = join("app/docs", d, "page.tsx");
  if (!order.includes(d) && existsSync(file) && read(file).startsWith(ROUTE_MARK)) {
    rmSync(join("app/docs", d), { recursive: true });
    console.log(`items: removed the old page app/docs/${d}/`);
  }
}

const tv = items.filter((i) => has(i.slug, "tv.tsx"));
write(
  "tv.ts",
  HEAD +
    'import { lazy, type ComponentType } from "react";\n' +
    'import type { ChannelProps } from "@/components/site/tv-screen";\n\n' +
    "// Each channel loads only when the iMac tunes to it, so the home page doesn't download every\n" +
    "// item up front (that made it heavy and slow to wake up, and caused hydration error #418).\n" +
    "type Channel = ComponentType<ChannelProps>;\n\n" +
    "export const TV: Record<string, Channel> = {\n" +
    tv.map((i) => `  "${i.slug}": lazy(() => import("@/items/${i.slug}/tv")),`).join("\n") +
    "\n};\n",
);

// The home page's falling stars. They are a Pro item, so the public copy of the repo doesn't have them, and
// its home page builds without.
write(
  "home-stars.tsx",
  HEAD +
    (items.some((i) => i.slug === "star-flurry")
      ? 'export { StarFlurry as HomeStars } from "@/items/star-flurry/star-flurry";\n'
      : "export function HomeStars(_: { density?: number; pile?: number; className?: string }) {\n  return null;\n}\n"),
);

// The two Interactions demos inside the micro-interactions post. They are Pro too, so the public copy shows an empty frame.
const blogDemo = (slug, name) =>
  items.some((i) => i.slug === slug)
    ? `export { ${name} } from "@/items/${slug}/demo";\n`
    : `export function ${name}() {\n  return null;\n}\n`;
write("blog-demos.tsx", HEAD + blogDemo("click-pop", "ClickPopDemo") + blogDemo("particle-wake", "ParticleWakeDemo"));

const members = items.filter((i) => i.family);
write(
  "thumbs.ts",
  HEAD +
    'import type { ComponentType } from "react";\n' +
    members.map((i) => `import { Thumb as ${id(i.slug)} } from "@/items/${i.slug}/demo";`).join("\n") +
    "\n\nexport const THUMBS: Record<string, ComponentType> = {\n" +
    members.map((i) => `  "${i.slug}": ${id(i.slug)},`).join("\n") +
    "\n};\n",
);

// Prompts are built into plain text files at build time (app/prompts/[file]/route.ts), so a
// docs page carries only a short look at each prompt and Copy fetches the whole text.
// Pro prompts are left out: scripts/pro-files.mjs writes those under /pro.
const prompted = items.filter((i) => has(i.slug, "prompts.ts") && !i.pro);
write(
  "prompts.ts",
  HEAD +
    "type Prompts = { installPrompt: (ts: string) => string; blendPrompt: (ts: string) => string };\n\n" +
    "export const PROMPTS: Record<string, () => Promise<Prompts>> = {\n" +
    prompted.map((i) => `  "${i.slug}": () => import("@/items/${i.slug}/prompts"),`).join("\n") +
    "\n};\n",
);

// The install list, oldest first, for `pnpm registry:build` (shadcn). Free items only.
const registry = {
  $schema: "https://ui.shadcn.com/schema/registry.json",
  name: "impeccable",
  homepage: SITE,
  items: items
    .filter((i) => ships(i) && !i.pro)
    .sort((a, b) => a.added.localeCompare(b.added))
    .map((i) => ({
      name: i.slug,
      type: "registry:component",
      title: i.name,
      description: JSON.parse(`"${i.description}"`),
      files: [{ path: `items/${i.slug}/${i.slug}.tsx`, type: "registry:component", target: `components/ui/${i.slug}.tsx` }],
    })),
};
const regText = JSON.stringify(registry, null, 2) + "\n";
if (!existsSync("registry.json") || read("registry.json") !== regText) writeFileSync("registry.json", regText);

console.log(`items: ${items.length} items checked, all pieces in place.`);
