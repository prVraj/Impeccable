import { GROUPS, COMPONENTS, FAMILIES, GITHUB } from "@/lib/site";
import { ORDER } from "@/items/list";
import { SITE, absolute } from "@/lib/seo";
import { BLOGS } from "@/lib/blogs";
import { TEMPLATES } from "@/lib/templates";

export const dynamic = "force-static";

/**
 * /llms.txt: a plain index of the site for AI tools (llmstxt.org format).
 * Built from the item list, grouped like the sidebar.
 */
export function GET() {
  const all = [...FAMILIES, ...COMPONENTS].sort((a, b) => ORDER.indexOf(a.slug) - ORDER.indexOf(b.slug));
  const ALL_COUNT = COMPONENTS.length;
  const groups = GROUPS.map((g) => {
    const items = all.filter((i) => i.group === g.id);
    if (!items.length) return "";
    return `## ${g.label}\n\n${items.map((i) => `- [${i.name}](${absolute(`/docs/${i.slug}`)}): ${i.description}`).join("\n")}\n`;
  }).filter(Boolean);

  const text = `# ${SITE.name}

> ${SITE.description}

${SITE.name} (also called ${SITE.alternateNames.join(", ")}) is a free, MIT-licensed library made by ${SITE.author.name} (${SITE.author.alternateName}). Every component, button, section and animation has a live preview, one file of code in TypeScript and JavaScript, an install command for projects set up with shadcn (\`npx shadcn@latest add ${SITE.url}/r/<name>.json\`), and two prompts: Install (adds it exactly as shown) and Blend (fits its look to your product without changing how it moves). Skills are downloadable files that teach an AI tool to work a certain way.

${groups.join("\n")}
## Blogs

${BLOGS.map((b) => `- [${b.title}](${absolute(`/blogs/${b.slug}`)}): ${b.description}`).join("\n")}
${TEMPLATES.length ? `\n## Templates\n\nFree page templates made from ${SITE.name} pieces, MIT licensed, each with a live preview.\n\n${TEMPLATES.map((t) => `- [${t.name}](${absolute(`/templates/${t.slug}`)}): ${t.kind}. ${t.description}`).join("\n")}\n` : ""}
## Common questions

- **What is ${SITE.name}?** A free, open source library of animated React components: buttons, loaders, backgrounds, page sections, page transitions and small interactions, and skills for AI coding tools. ${ALL_COUNT} pieces in all so far, each designed and tuned by hand.
- **Is it free?** Yes. Everything is MIT licensed, with no paid tier.
- **Which projects does it work with?** Any React project, Next.js included. Each piece is one file in TypeScript or JavaScript. Projects set up with shadcn can add a piece with one command.
- **Does it need Motion (Framer Motion) or GSAP?** No. The pieces are written with React and the browser's own animation tools, so there is no animation package to install.
- **How is it different from other animated component libraries?** Every piece ships with two prompts for AI tools like Claude Code, Cursor and v0. Install adds it exactly as shown. Blend asks a few questions about your product first, then fits the look to it without changing how it moves.
- **Who makes it?** ${SITE.author.name} (${SITE.author.alternateName}), a ${SITE.author.jobTitle.toLowerCase()} from ${SITE.author.homeLocation.split(",")[0]}.

## Optional

- [Introduction](${absolute("/docs")}): why the library exists, what every item comes with, and how the Install and Blend prompts work.
- [All components](${absolute("/components")}): every item in one list, newest first, with a picture of each.
- [Blogs](${absolute("/blogs")}): writing on micro-interactions, motion and craft, with live examples.
- [Templates](${absolute("/templates")}): free landing page and portfolio templates built from the library, with live previews.
- [Source code on GitHub](${GITHUB}): the full site and every component, MIT licensed.
`;
  return new Response(text, { headers: { "Content-Type": "text/plain; charset=utf-8" } });
}
