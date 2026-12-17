// Deletes out/ and .next/ so a build starts from nothing. The Desktop's cloud sync leaves copies like
// "file 2.txt" in both folders, and an old one in out/ would be deployed with the site.
// With --check it deletes nothing: it stops when such a copy is in out/ (the sync can make one during a
// build). Used by `pnpm deploy:staging`, which cleans, builds, checks and only then deploys.
import { existsSync, readdirSync, rmSync } from "node:fs";

if (process.argv.includes("--check")) {
  if (!existsSync("out/index.html")) {
    console.error("clean: out/ has no site in it. Run `pnpm build` first.");
    process.exit(1);
  }
  const copies = readdirSync("out", { recursive: true }).filter((p) => / \d+(\.[^/]+)?$/.test(p));
  if (copies.length) {
    console.error(`clean: ${copies.length} copied files in out/, like "${copies[0]}". Nothing was deployed. Run it again.`);
    process.exit(1);
  }
  console.log("clean: no copied files in out/.");
} else {
  for (const dir of ["out", ".next"]) rmSync(dir, { recursive: true, force: true, maxRetries: 5, retryDelay: 200 });
  console.log("clean: out/ and .next/ are gone.");
}
