// `pnpm start`: serves the built site (out/, written by `pnpm build`) the way Vercel does,
// so you can check it before pushing. Pages without .html (/docs/agent-draw), the headers and
// redirects from vercel.json, and 404.html for anything missing. Plain Node, no packages.
// PORT=3001 pnpm start to use another port.

import { createServer } from "node:http";
import { readFile, stat } from "node:fs/promises";
import { extname, join, normalize } from "node:path";

const ROOT = join(process.cwd(), "out");
const PORT = Number(process.env.PORT) || 3000;
const vercel = JSON.parse(await readFile("vercel.json", "utf8"));

const TYPES = {
  ".html": "text/html; charset=utf-8",
  ".txt": "text/plain; charset=utf-8",
  ".json": "application/json",
  ".js": "text/javascript",
  ".css": "text/css",
  ".svg": "image/svg+xml",
  ".webp": "image/webp",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".mp4": "video/mp4",
  ".webm": "video/webm",
  ".woff2": "font/woff2",
  ".zip": "application/zip",
  ".xml": "application/xml",
  ".mp3": "audio/mpeg",
};

// vercel.json sources like "/components/:slug" or "/(.*)" as regular expressions.
// ":slug((?!__next)[^/]+)" keeps its own pattern for that part (one per source).
const toRegex = (source) =>
  new RegExp(
    "^" +
      source
        .replace(/\.(?!\*)/g, "\\.")
        .replace(/:(\w+)(?:\((.*)\))?/g, (_, name, pattern) => `(?<${name}>${pattern ?? "[^/]+"})`) +
      "$",
  );
const headers = vercel.headers.map((r) => [toRegex(r.source), r.headers]);
const redirects = vercel.redirects.map((r) => [toRegex(r.source), r]);

const isFile = (p) => stat(p).then((s) => s.isFile(), () => false);

createServer(async (req, res) => {
  const path = decodeURIComponent(new URL(req.url, "http://x").pathname);
  for (const [re, list] of headers) if (re.test(path)) for (const h of list) res.setHeader(h.key, h.value);

  for (const [re, r] of redirects) {
    const m = re.exec(path);
    if (m) {
      const to = r.destination.replace(/:(\w+)/g, (_, k) => m.groups?.[k] ?? "");
      res.writeHead(r.permanent ? 308 : 307, { Location: to }).end();
      return;
    }
  }
  if (path.length > 1 && path.endsWith("/")) {
    res.writeHead(308, { Location: path.slice(0, -1) }).end();
    return;
  }

  const base = normalize(join(ROOT, path));
  if (!base.startsWith(ROOT)) return res.writeHead(400).end();
  const tries = path === "/" ? [join(ROOT, "index.html")] : [base, `${base}.html`];
  for (const file of tries) {
    if (await isFile(file)) {
      res.writeHead(200, { "Content-Type": TYPES[extname(file)] ?? "application/octet-stream" });
      res.end(req.method === "HEAD" ? undefined : await readFile(file));
      return;
    }
  }
  res.writeHead(404, { "Content-Type": TYPES[".html"] });
  res.end(await readFile(join(ROOT, "404.html")).catch(() => "Not found"));
}).listen(PORT, () => console.log(`Built site on http://localhost:${PORT} (out/, with vercel.json headers and redirects)`));
