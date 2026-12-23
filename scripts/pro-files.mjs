// Runs near the end of `pnpm build`. Writes everything a Pro key opens to out/pro/, and nowhere else: each
// Pro template's zip, and each Pro item's code and prompts. The backend checks the key before it hands one
// over (worker/api/files.ts). In the public copy there is no Pro code, so it writes nothing.
// Addresses must match slugForFile() in lib/pro.ts.
import { rmSync } from "node:fs";
import { crc32, deflateRawSync } from "node:zlib";
import { itemFiles, load, present, save, templateFiles, TMP } from "./pro-kit.mjs";

const OUT = "out/pro";
rmSync(OUT, { recursive: true, force: true });

// A host without our backend would hand these files to anyone, so there they are never written.
if (process.env.VERCEL) {
  console.log("pro-files: skipped, this host has no key check for /pro.");
  process.exit(0);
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

const { items, templates } = await present();
const wrote = [];

for (const slug of templates) {
  const files = await templateFiles(slug);
  const data = zip(Object.fromEntries(Object.entries(files).map(([path, content]) => [`${slug}/${path}`, content])));
  save(`${OUT}/templates/${slug}.zip`, data);
  wrote.push(`${slug}.zip (${Object.keys(files).length} files, ${Math.round(data.length / 1024)} KB)`);
}

// Items: the same files a free item gets, in the same shape, but under /pro.
if (items.length) {
  const { highlight } = await load("lib/highlight.ts");
  for (const slug of items) {
    const f = await itemFiles(slug);
    for (const lang of ["tsx", "jsx"]) save(`${OUT}/code/${slug}.${lang}.json`, JSON.stringify({ html: await highlight(f[lang], lang), code: f[lang] }));
    save(`${OUT}/prompts/${slug}.install.txt`, f.install);
    save(`${OUT}/prompts/${slug}.blend.txt`, f.blend);
    wrote.push(slug);
  }
}
rmSync(TMP, { recursive: true, force: true });
console.log(wrote.length ? `pro-files: wrote ${wrote.join(", ")} to ${OUT}/` : "pro-files: no Pro code here, nothing written.");
