// Stops `pnpm check` when Pro source could reach the public repo (2026-12-14).
// It reads which items (items/<slug>/info.ts, `pro: true`) and templates (lib/templates.ts, `pro: true`)
// are Pro, checks that each one's paths are listed in .mirror-exclude, and that no other file in git
// holds a copy of their source. A public clone has no Pro source: then only the list is checked.
// Run it alone with `node scripts/pro-check.mjs`.
// With --built (the last step of `pnpm build`) it looks at the finished site instead: no file in out/
// may hold Pro source except out/pro/, which the backend opens only for a key. It also checks the payment links.
import { execFileSync } from "node:child_process";
import { existsSync, readFileSync, readdirSync, statSync } from "node:fs";
import { join } from "node:path";

const BUILT = process.argv.includes("--built");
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

// Every Pro thing must also be in lib/pro.ts: that list decides what a key opens.
const proSrc = existsSync("lib/pro.ts") ? read("lib/pro.ts") : "";
const listed = (name) => [...(proSrc.match(new RegExp(`${name}[^=]*=\\s*\\[([^\\]]*)\\]`))?.[1] ?? "").matchAll(/"([a-z0-9-]+)"/g)].map((m) => m[1]);
for (const [what, name, flagged] of [["item", "PRO_ITEMS", proItems], ["template", "PRO_TEMPLATES", proTemplates]]) {
  const list = listed(name);
  for (const s of flagged) if (!list.includes(s)) errors.push(`The ${what} "${s}" has \`pro: true\` but is missing from ${name} in lib/pro.ts.`);
  // A Pro item's folder is gone in the public copy, so only a folder that is here can be wrong.
  for (const s of list) if (!flagged.includes(s) && (what === "template" || existsSync(`items/${s}`))) errors.push(`${name} in lib/pro.ts lists "${s}", but that ${what} has no \`pro: true\`.`);
}

// 4. No copy of Pro source anywhere else in git (generated files, the install registry, ...), or,
// with --built, anywhere public in the finished site.
const sourceFiles = [];
const walk = (dir) => {
  if (!existsSync(dir)) return;
  for (const f of readdirSync(dir)) {
    const p = join(dir, f);
    if (statSync(p).isDirectory()) walk(p);
    else if (/\.(tsx?|mjs|jsx?|css)$/.test(f)) sourceFiles.push(p);
  }
};
for (const slug of proItems) walk(join("items", slug));
for (const slug of proTemplates) walk(join("components/templates", slug));

// In the built site, source can hide inside JSON (\" and \n) or as colored HTML (<span>s and &lt;).
// This adds those readings after the text itself, so the same lines are found in all three.
const ENTITIES = { "&lt;": "<", "&gt;": ">", "&amp;": "&", "&quot;": '"', "&#x27;": "'", "&#39;": "'", "&#x3C;": "<", "&#x26;": "&" };
const plain = (text) => {
  const unescaped = text.replace(/\\+n/g, "\n").replace(/\\+u003c/gi, "<").replace(/\\+(["'`])/g, "$1");
  const untagged = unescaped.replace(/<[^<>]*>/g, "").replace(/&(?:lt|gt|amp|quot|#x?[0-9a-f]+);/gi, (e) => ENTITIES[e] ?? e);
  return `${text}\n${unescaped}\n${untagged}`;
};

/**
 * For the built site: a file's lines that are code or comments, without text in quotes. A live demo is
 * public, and it carries its component's own texts and styles; code and comments never survive the build.
 */
function codeLines(ts, file) {
  const src = read(file);
  const sf = ts.createSourceFile(file, src, ts.ScriptTarget.Latest, true, file.endsWith("x") ? ts.ScriptKind.TSX : ts.ScriptKind.TS);
  const quoted = [];
  const visit = (n) => {
    if (ts.isStringLiteralLike(n) || ts.isTemplateExpression(n) || ts.isJsxText(n)) quoted.push([n.getStart(sf), n.end]);
    else ts.forEachChild(n, visit);
  };
  visit(sf);
  let at = 0;
  return src.split("\n").filter((l) => {
    const [from, to] = [at, at + l.length];
    at = to + 1;
    return !quoted.some(([a, b]) => a < to && b > from && Math.min(b, to) - Math.max(a, from) > 20);
  });
}

if (sourceFiles.length) {
  // Each source file's fingerprint: its long, distinctive lines (no imports, comments or icon shapes,
  // which other files share by design). A copy is a file holding several of one file's lines.
  const MATCHES = 3;
  const prints = [];
  // Lines two or more free items already share (the standard sentences in every prompt, common demo
  // markup) say nothing about where a file came from.
  const seenIn = new Map();
  for (const slug of existsSync("items") ? readdirSync("items") : []) {
    if (proItems.includes(slug) || !statSync(join("items", slug)).isDirectory()) continue;
    const lines = new Set(readdirSync(join("items", slug)).filter((f) => /\.tsx?$/.test(f)).flatMap((f) => read(join("items", slug, f)).split("\n").map((l) => l.trim())));
    for (const l of lines) if (l.length >= 60) seenIn.set(l, (seenIn.get(l) ?? 0) + 1);
  }
  const ts = BUILT ? (await import("typescript")).default : null;
  for (const f of sourceFiles) {
    const code = BUILT && /\.(tsx?|mjs|jsx?)$/.test(f);
    const lines = [
      ...new Set(
        (code ? codeLines(ts, f) : read(f).split("\n"))
          .map((l) => l.trim())
          .filter((l) => l.length >= 60 && !(code ? /^(import|export \{)/ : /^(import|export \{|\/\/|\*|\/\*)/).test(l) && !/\bd[=:]\s*["'{]/.test(l) && !((seenIn.get(l) ?? 0) >= 2)),
      ),
    ];
    if (lines.length) prints.push({ file: f, lines: lines.slice(0, 12), need: Math.min(MATCHES, lines.length) });
  }
  let tracked = [];
  const everyFile = (dir, skip = new Set()) => {
    for (const f of readdirSync(dir)) {
      if (skip.has(f)) continue;
      const p = dir === "." ? f : join(dir, f);
      if (statSync(p).isDirectory()) everyFile(p, skip);
      else tracked.push(p);
    }
  };
  if (BUILT) everyFile("out");
  else try {
    tracked = execFileSync("git", ["ls-files", "-z"], { encoding: "utf8", maxBuffer: 64 * 1024 * 1024 }).split("\0").filter(Boolean);
  } catch {
    // Not a git checkout (a plain copy): check every file in the folder instead.
    everyFile(".", new Set(["node_modules", ".git", ".next", "out", ".wrangler", ".vercel"]));
  }
  const own = new Set(sourceFiles);
  for (const path of tracked) {
    if (BUILT ? path.startsWith("out/pro/") : isExcluded(path) || own.has(path) || !existsSync(path)) continue;
    if (BUILT && /\.zip$/i.test(path) && proTemplates.some((s) => path.includes(s))) errors.push(`${path} is a Pro template's download outside out/pro/.`);
    if (/\.(webp|png|jpe?g|gif|avif|ico|woff2?|ttf|mp3|mp4|webm|zip|pdf)$/i.test(path)) continue;
    const size = statSync(path).size;
    if (size > 4 * 1024 * 1024) continue;
    const text = BUILT ? plain(read(path)) : read(path);
    const hit = prints.find((p) => p.lines.filter((l) => text.includes(l)).length >= p.need);
    if (hit) errors.push(BUILT ? `${path} holds Pro source from ${hit.file}. In the built site, Pro code may only be in out/pro/.` : `${path} holds Pro source from ${hit.file}. Pro code must stay in paths listed in .mirror-exclude.`);
  }
}

// 5. The built site: paid files only where the backend guards them, and only real payment links.
if (BUILT) {
  if (existsSync("out/pro")) {
    // Comments out first, so a commented line can't count as the setting.
    const settings = existsSync("wrangler.jsonc") ? read("wrangler.jsonc").replace(/^\s*\/\/.*$/gm, "") : "";
    const first = settings.match(/"run_worker_first":\s*\[([^\]]*)\]/)?.[1] ?? "";
    if (!first.includes('"/pro/*"') || !/"main":\s*"worker\/index\.ts"/.test(settings) || !existsSync("worker/api/files.ts"))
      errors.push('out/pro/ exists, but nothing checks the key: wrangler.jsonc needs "main": "worker/index.ts" and "/pro/*" in run_worker_first.');
  }
  if (process.env.NEXT_PUBLIC_PAYMENTS !== "test" && existsSync("out/pricing.html") && /https:\/\/test\.[a-z.]*\/buy\//.test(read("out/pricing.html")))
    errors.push("/pricing has a pretend-money payment link. Build without NEXT_PUBLIC_PAYMENTS=test (look in .env.local too).");
}
// The real links, as typed in lib/buy.ts: a test link or a typo there would lose sales without a sound.
const buySrc = existsSync("lib/buy.ts") ? read("lib/buy.ts") : "";
const live = Object.fromEntries([...(buySrc.match(/const LIVE[^=]*=\s*\{([^}]*)\}/)?.[1] ?? "").matchAll(/^\s*"?([a-z0-9-]+)"?:\s*"([^"]*)"/gm)].map((m) => [m[1], m[2]]));
for (const [plan, link] of Object.entries(live))
  if (link && !/^https:\/\/checkout\.dodopayments\.com\/buy\/pdt_\w+$/.test(link)) errors.push(`lib/buy.ts: the LIVE link for "${plan}" should look like https://checkout.dodopayments.com/buy/pdt_... with nothing after it.`);
const orders = buySrc.match(/ORDERS_LINK[^=]*=\s*"([^"]*)"/)?.[1];
if (orders && !/^https:\/\/customer\.dodopayments\.com\/login\/\w+$/.test(orders)) errors.push("lib/buy.ts: ORDERS_LINK should look like https://customer.dodopayments.com/login/bus_...");
// What is sold must be what the backend accepts, or people pay for a key that opens nothing.
if (existsSync("wrangler.jsonc")) {
  const liveSettings = read("wrangler.jsonc").split(/^\s*"env":/m)[0];
  for (const [plan, link] of Object.entries(live)) {
    const id = liveSettings.match(new RegExp(`"PRODUCT_${plan.toUpperCase()}":\\s*"([^"]*)"`))?.[1];
    if (link && !link.endsWith(`/${id}`)) errors.push(`The live "${plan}" link in lib/buy.ts sells a different product than PRODUCT_${plan.toUpperCase()} in wrangler.jsonc ("${id ?? ""}").`);
  }
}

if (errors.length) {
  console.error(`pro-check: ${errors.length} problem${errors.length === 1 ? "" : "s"}:\n- ${errors.join("\n- ")}`);
  process.exit(1);
}
console.log(`pro-check: ${BUILT ? "built site " : ""}ok (${proItems.length} Pro item${proItems.length === 1 ? "" : "s"}, ${proTemplates.length} Pro template${proTemplates.length === 1 ? "" : "s"}, ${excluded.length} excluded path${excluded.length === 1 ? "" : "s"}).`);
