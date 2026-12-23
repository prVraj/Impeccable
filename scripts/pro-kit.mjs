// What every paid thing consists of, for the two places it goes: the site's /pro files
// (scripts/pro-files.mjs) and the private repo Lifetime buyers can read (scripts/pro-repo.mjs).
import { existsSync, mkdirSync, readFileSync, readdirSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { pathToFileURL } from "node:url";
import ts from "typescript";

export const read = (p) => readFileSync(p, "utf8");
export const save = (path, data) => {
  mkdirSync(dirname(path), { recursive: true });
  writeFileSync(path, data);
};

// Loads a small TypeScript file of ours. It is turned into plain JavaScript in .next first.
export const TMP = ".next/pro-files";
let n = 0;
export async function load(path) {
  const { outputText } = ts.transpileModule(read(path), {
    compilerOptions: { target: ts.ScriptTarget.ES2022, module: ts.ModuleKind.ESNext },
  });
  const file = join(TMP, `${process.pid}-${n++}.mjs`);
  save(file, outputText);
  return import(pathToFileURL(resolve(file)).href);
}

/** The Pro items and templates whose code is here. In the public copy: none. */
export async function present() {
  const { PRO_ITEMS, PRO_TEMPLATES } = await load("lib/pro.ts");
  return {
    items: PRO_ITEMS.filter((slug) => existsSync(`items/${slug}/${slug}.tsx`)),
    templates: PRO_TEMPLATES.filter((slug) => existsSync(`components/templates/${slug}`)),
  };
}

/** One template as a small project that runs on its own: { path: content }. Its kit.mjs says what goes in. */
export async function templateFiles(slug) {
  const dir = `components/templates/${slug}`;
  if (!existsSync(`${dir}/kit.mjs`)) throw new Error(`${dir}/kit.mjs is missing. It says what people get when they download ${slug}.`);
  const { default: kit } = await import(pathToFileURL(resolve(dir, "kit.mjs")).href);
  const pkg = JSON.parse(read("package.json"));
  return kit({
    read,
    bytes: (p) => readFileSync(p),
    list: (p) => readdirSync(p).filter((f) => !/ \d+\.\w+$/.test(f)), // not the desktop sync's "name 2.tsx" copies
    version: (name) => pkg.dependencies[name] ?? pkg.devDependencies[name],
  });
}

/** One item: its code in both languages, its two prompts and its details. */
export async function itemFiles(slug) {
  const tsx = read(`items/${slug}/${slug}.tsx`);
  const prompts = await load(`items/${slug}/prompts.ts`);
  const { info } = await load(`items/${slug}/info.ts`);
  return { info, tsx, jsx: read(`generated/pro/js/${slug}/${slug}.jsx`), install: prompts.installPrompt(tsx), blend: prompts.blendPrompt(tsx) };
}
