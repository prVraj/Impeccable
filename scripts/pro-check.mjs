// Stops `pnpm check` when Pro source could reach the public repo (2026-12-14).
// It reads which items (items/<slug>/info.ts, `pro: true`) and templates (lib/templates.ts, `pro: true`)
// are Pro, checks that each one's paths are listed in .mirror-exclude, and that no other file in git
// holds a copy of their source. A public clone has no Pro source: then only the list is checked.
// Run it alone with `node scripts/pro-check.mjs`.
import { execFileSync } from "node:child_process";
import { existsSync, readFileSync, readdirSync, statSync } from "node:fs";
import { join } from "node:path";

const errors = [];
const read = (p) => readFileSync(p, "utf8");

// 1. The list of paths kept out of the public repo.
if (!existsSync(".mirror-exclude")) {
  console.error("pro-check: .mirror-exclude is missing. It lists the paths that never reach the public repo.");
  process.exit(1);
}
const excluded = read(".mirror-exclude")
  .split("\n")
  .map((l) => l.trim())
  .filter((l) => l && !l.startsWith("#"))
  .map((l) => l.replace(/^literal:/, ""));
for (const l of excluded) {
  if (/^(glob|regex):/.test(l)) errors.push(`.mirror-exclude: "${l}" uses a pattern. Write plain paths only (a folder ends with "/"), so this check can read them.`);
}
const isExcluded = (path) => excluded.some((e) => (e.endsWith("/") ? path.startsWith(e) || path === e.slice(0, -1) : path === e || path.startsWith(e + "/")));

// 2. Which items and templates are Pro.
const proItems = existsSync("items")
  ? readdirSync("items").filter((slug) => {
      const info = join("items", slug, "info.ts");
      return statSync(join("items", slug)).isDirectory() && existsSync(info) && /^\s*pro:\s*true\b/m.test(read(info));
    })
  : [];
const templatesSrc = existsSync("lib/templates.ts") ? read("lib/templates.ts") : "";
// Each template entry starts at its `slug:` line; a `pro: true` before the next `slug:` belongs to it.
const proTemplates = templatesSrc
  .split(/(?=^\s*slug:\s*")/m)
  .map((part) => ({ slug: part.match(/^\s*slug:\s*"([a-z0-9-]+)"/m)?.[1], pro: /^\s*pro:\s*true\b/m.test(part) }))
  .filter((t) => t.slug && t.pro)
  .map((t) => t.slug);

// 3. Every Pro path must be in the list.
const need = [];
for (const slug of proItems) need.push(`items/${slug}/`);
for (const slug of proTemplates) need.push(`components/templates/${slug}/`, `app/templates/${slug}/preview/`);
for (const p of need) if (!isExcluded(p)) errors.push(`"${p}" is Pro but missing from .mirror-exclude. Add it there, one path per line.`);

// 4. No copy of Pro source anywhere else in git (generated files, the install registry, ...).
const sourceFiles = [];
const walk = (dir) => {
  if (!existsSync(dir)) return;
  for (const f of readdirSync(dir)) {
    const p = join(dir, f);
    if (statSync(p).isDirectory()) walk(p);
    else if (/\.(tsx?|jsx?|css)$/.test(f)) sourceFiles.push(p);
  }
};
for (const slug of proItems) walk(join("items", slug));
for (const slug of proTemplates) walk(join("components/templates", slug));

if (sourceFiles.length) {
  // Each source file's fingerprint: its long, distinctive lines (no imports, comments or icon shapes,
  // which other files share by design). A copy is a file holding several of one file's lines.
  const MATCHES = 3;
  const prints = [];
  for (const f of sourceFiles) {
    const lines = [
      ...new Set(
        read(f)
          .split("\n")
          .map((l) => l.trim())
          .filter((l) => l.length >= 60 && !/^(import|export \{|\/\/|\*|\/\*)/.test(l) && !/\bd[=:]\s*["'{]/.test(l)),
      ),
    ];
    if (lines.length) prints.push({ file: f, lines: lines.slice(0, 12), need: Math.min(MATCHES, lines.length) });
  }
  let tracked = [];
  try {
    tracked = execFileSync("git", ["ls-files", "-z"], { encoding: "utf8", maxBuffer: 64 * 1024 * 1024 }).split("\0").filter(Boolean);
  } catch {
    // Not a git checkout (a plain copy): check every file in the folder instead.
    const skip = new Set(["node_modules", ".git", ".next", "out", ".wrangler", ".vercel"]);
    const all = (dir) => {
      for (const f of readdirSync(dir)) {
        if (skip.has(f)) continue;
        const p = dir === "." ? f : join(dir, f);
        if (statSync(p).isDirectory()) all(p);
        else tracked.push(p);
      }
    };
    all(".");
  }
  const own = new Set(sourceFiles);
  for (const path of tracked) {
    if (isExcluded(path) || own.has(path) || !existsSync(path)) continue;
    if (/\.(webp|png|jpe?g|gif|avif|ico|woff2?|ttf|mp3|mp4|webm|zip|pdf)$/i.test(path)) continue;
    const size = statSync(path).size;
    if (size > 4 * 1024 * 1024) continue;
    const text = read(path);
    const hit = prints.find((p) => p.lines.filter((l) => text.includes(l)).length >= p.need);
    if (hit) errors.push(`${path} holds Pro source from ${hit.file}. Pro code must stay in paths listed in .mirror-exclude.`);
  }
}

if (errors.length) {
  console.error(`pro-check: ${errors.length} problem${errors.length === 1 ? "" : "s"}:\n- ${errors.join("\n- ")}`);
  process.exit(1);
}
console.log(`pro-check: ok (${proItems.length} Pro item${proItems.length === 1 ? "" : "s"}, ${proTemplates.length} Pro template${proTemplates.length === 1 ? "" : "s"}, ${excluded.length} excluded path${excluded.length === 1 ? "" : "s"}).`);
