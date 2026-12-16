// Runs last in `pnpm build`. Writes everything people pay for to out/pro/, and nowhere else: each
// Pro template's zip, and each Pro item's code, prompts and install file. The backend opens /pro only
// for people who bought it (worker/pro/access.ts). In the public copy there is no Pro code, so it
// writes nothing. Addresses must match productForFile() in lib/pro.ts.
import { existsSync, mkdirSync, readFileSync, readdirSync, rmSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { pathToFileURL } from "node:url";
import { crc32, deflateRawSync } from "node:zlib";
import ts from "typescript";

const OUT = "out/pro";
const read = (p) => readFileSync(p, "utf8");
const save = (path, data) => {
  mkdirSync(dirname(path), { recursive: true });
  writeFileSync(path, data);
};

rmSync(OUT, { recursive: true, force: true });

// A host without our backend would hand these files to anyone, so there they are never written.
if (process.env.VERCEL) {
  console.log("pro-files: skipped, this host has no access check for /pro.");
  process.exit(0);
}

// Loads a small TypeScript file of ours. It is turned into plain JavaScript in .next first.
const TMP = ".next/pro-files";
let n = 0;
async function load(path) {
  const { outputText } = ts.transpileModule(read(path), {
    compilerOptions: { target: ts.ScriptTarget.ES2022, module: ts.ModuleKind.ESNext },
  });
  const file = join(TMP, `${n++}.mjs`);
  save(file, outputText);
  return import(pathToFileURL(resolve(file)).href);
}

/** A zip file made by hand, so no package is needed. The same files always give the same zip. */
function zip(files) {
  const DATE = ((2026 - 1980) << 9) | (1 << 5) | 1; // one fixed day
  const parts = [];
  const index = [];
  let at = 0;
  for (const [name, content] of Object.entries(files).sort(([a], [b]) => (a < b ? -1 : 1))) {
    const path = Buffer.from(name);
    const raw = Buffer.from(content);
    const packed = deflateRawSync(raw, { level: 9 });
    const head = Buffer.alloc(26); // the part both records share
    head.writeUInt16LE(20, 0); // version
    head.writeUInt16LE(0x0800, 2); // names are UTF-8
    head.writeUInt16LE(8, 4); // deflate
    head.writeUInt16LE(DATE, 8);
    head.writeUInt32LE(crc32(raw), 10);
    head.writeUInt32LE(packed.length, 14);
    head.writeUInt32LE(raw.length, 18);
    head.writeUInt16LE(path.length, 22);
    parts.push(Buffer.from("PK\x03\x04"), head, path, packed);
    const tail = Buffer.alloc(14);
    tail.writeUInt32LE((0o100644 << 16) >>> 0, 6); // an ordinary file anyone may read
    tail.writeUInt32LE(at, 10);
    index.push(Buffer.from("PK\x01\x02"), Buffer.from([20, 3]), head, tail, path);
    at += 30 + path.length + packed.length;
  }
  const list = Buffer.concat(index);
  const end = Buffer.alloc(18);
  const count = Object.keys(files).length;
  end.writeUInt16LE(count, 4);
  end.writeUInt16LE(count, 6);
  end.writeUInt32LE(list.length, 8);
  end.writeUInt32LE(at, 12);
  return Buffer.concat([...parts, list, Buffer.from("PK\x05\x06"), end]);
}

const { PRO_ITEMS, PRO_TEMPLATES } = await load("lib/pro.ts");
const wrote = [];

// Templates: components/templates/<slug>/kit.mjs says what goes in the zip.
for (const slug of PRO_TEMPLATES) {
  const dir = `components/templates/${slug}`;
  if (!existsSync(dir)) continue; // the public copy
  if (!existsSync(`${dir}/kit.mjs`)) throw new Error(`${dir}/kit.mjs is missing. It says what buyers of ${slug} download.`);
  const { default: kit } = await import(pathToFileURL(resolve(dir, "kit.mjs")).href);
  const pkg = JSON.parse(read("package.json"));
  const files = kit({
    read,
    bytes: (p) => readFileSync(p),
    list: (p) => readdirSync(p).filter((f) => !/ \d+\.\w+$/.test(f)), // not the desktop sync's "name 2.tsx" copies
    version: (name) => pkg.dependencies[name] ?? pkg.devDependencies[name],
  });
  const data = zip(Object.fromEntries(Object.entries(files).map(([path, content]) => [`${slug}/${path}`, content])));
  save(`${OUT}/templates/${slug}.zip`, data);
  wrote.push(`${slug}.zip (${Object.keys(files).length} files, ${Math.round(data.length / 1024)} KB)`);
}

// Items: the same files a free item gets, in the same shape, but under /pro.
const present = PRO_ITEMS.filter((slug) => existsSync(`items/${slug}/${slug}.tsx`));
if (present.length) {
  const { highlight } = await load("lib/highlight.ts");
  for (const slug of present) {
    const code = { tsx: read(`items/${slug}/${slug}.tsx`), jsx: read(`generated/pro/js/${slug}/${slug}.jsx`) };
    for (const [lang, text] of Object.entries(code)) {
      save(`${OUT}/code/${slug}.${lang}.json`, JSON.stringify({ html: await highlight(text, lang), code: text }));
    }
    const prompts = await load(`items/${slug}/prompts.ts`);
    save(`${OUT}/prompts/${slug}.install.txt`, prompts.installPrompt(code.tsx));
    save(`${OUT}/prompts/${slug}.blend.txt`, prompts.blendPrompt(code.tsx));
    const { info } = await load(`items/${slug}/info.ts`);
    const path = `items/${slug}/${slug}.tsx`;
    const install = {
      $schema: "https://ui.shadcn.com/schema/registry-item.json",
      name: slug,
      title: info.name,
      description: info.description,
      files: [{ path, content: code.tsx, type: "registry:component", target: `components/ui/${slug}.tsx` }],
      type: "registry:component",
    };
    save(`${OUT}/r/${slug}.json`, JSON.stringify(install, null, 2) + "\n");
    wrote.push(slug);
  }
}
rmSync(TMP, { recursive: true, force: true });
console.log(wrote.length ? `pro-files: wrote ${wrote.join(", ")} to ${OUT}/` : "pro-files: no Pro code here, nothing written.");
