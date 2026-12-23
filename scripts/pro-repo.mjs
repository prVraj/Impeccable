// Fills the private GitHub repo that Lifetime buyers can read. Run it after a Pro item or template changed:
//
//   pnpm pro:repo ~/Developer/impeccable-pro
//
// The folder is your copy of that repo, outside this project. It rewrites components/, templates/, README.md
// and LICENSE.md there and touches nothing else. It never commits or pushes: that stays with you.
import { existsSync, readdirSync, realpathSync, rmSync, statSync } from "node:fs";
import { homedir } from "node:os";
import { join, resolve, sep } from "node:path";
import { itemFiles, present, read, save, templateFiles, TMP } from "./pro-kit.mjs";

const stop = (why) => {
  console.error(`pro-repo: ${why}`);
  process.exit(1);
};

const where = process.argv[2];
if (!where) stop("say which folder, like: pnpm pro:repo ~/Developer/impeccable-pro");
const folder = resolve(where.replace(/^~(?=\/|$)/, homedir()));
if (!existsSync(folder) || !statSync(folder).isDirectory()) stop(`there is no folder ${folder}.`);
// Paid code must not land in this project: it could be committed, or go online with the site.
const out = realpathSync(folder);
const here = realpathSync(".");
if (out === here || out.startsWith(here + sep) || here.startsWith(out + sep)) stop("choose a folder outside this project.");
// Only an empty folder or a copy of that repo, so a wrong path can't wipe someone's own components/.
const inside = readdirSync(out).filter((f) => f !== ".DS_Store" && f !== ".git");
if (inside.length && !(existsSync(join(out, "README.md")) && read(join(out, "README.md")).startsWith("# Impeccable UI Pro\n")))
  stop(`${out} has other files in it. Use an empty folder or your copy of the Pro repo.`);

const { items, templates } = await present();
if (!items.length && !templates.length) stop("there is no Pro code here.");
for (const dir of ["components", "templates"]) rmSync(join(out, dir), { recursive: true, force: true });

const rows = [];
for (const slug of items) {
  const f = await itemFiles(slug);
  const dir = join(out, "components", slug);
  save(join(dir, `${slug}.tsx`), f.tsx);
  save(join(dir, `${slug}.jsx`), f.jsx);
  save(join(dir, "install-prompt.txt"), f.install);
  save(join(dir, "blend-prompt.txt"), f.blend);
  rows.push(`- [${f.info.name}](components/${slug}): ${f.info.blurb}`);
}
for (const slug of templates) {
  for (const [path, content] of Object.entries(await templateFiles(slug))) save(join(out, "templates", slug, path), content);
  rows.push(`- [${slug[0].toUpperCase() + slug.slice(1)} template](templates/${slug}): a whole page, start with its README.`);
}

save(
  join(out, "README.md"),
  `# Impeccable UI Pro

Everything in Pro, for Lifetime members. New pieces and fixes land here first, so pull now and then.

${rows.join("\n")}

A component is one file: copy the .tsx (or the .jsx) into your project, or paste its install prompt into your AI tool.
Live previews and docs: https://impeccable-ui.com

This code is under the Pro License (LICENSE.md). Please don't share it or make a public copy.
Something broken? vrajsensei@gmail.com
`,
);
save(join(out, "LICENSE.md"), read("content/legal/license.md"));
rmSync(TMP, { recursive: true, force: true });
console.log(`pro-repo: wrote ${items.length} components and ${templates.length} templates to ${out}. Look it over, then commit and push it there.`);
