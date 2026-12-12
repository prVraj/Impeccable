import { readFile } from "node:fs/promises";
import { join } from "node:path";
import Link from "@/components/site/link";
import { DocsLayout } from "@/components/site/docs-layout";
import { Code, DocSection, Lede, PageTitle, PropsTable } from "@/components/site/doc-parts";
import { EmojiHeroDemo } from "./demo";
import { Showcase } from "@/components/site/showcase";
import { Tabs } from "@/components/site/tabs";
import { Html, promptTab } from "@/components/site/html";
import { highlight } from "@/lib/highlight";
import { blendPrompt as buildBlendPrompt, installPrompt as buildInstallPrompt } from "./prompts";
import type { ItemInfo } from "@/lib/site";

const REGISTRY_URL = "https://impeccable-ui.com/r/emoji-hero.json";

const TYPES_CODE = `// Emoji (default): picks from 25 mixed emojis, or your own set.
<EmojiHero title={"Make something\\nfor humans"} />
<EmojiHero title={"Cook something\\nyou love"} emojis={["🍝", "🥑", "🍓", "🧄", "🍋", "🥐"]} />

// Images: give it pictures and the letters turn into them, cropped round.
<EmojiHero
  title={"Built by people\\nwho care"}
  images={["/team/ana.webp", "/team/leo.webp", "/team/mia.webp", "/team/sam.webp"]}
/>`;

const USAGE = `import { EmojiHero } from "@/components/ui/emoji-hero";

export default function Home() {
  return (
    <main>
      <EmojiHero
        title={"Components that\\nfeel alive"}
        description="Copy one in, or let your AI blend it into your brand."
      >
        <a href="/components" className="rounded-full border px-5 py-2.5">
          Browse components
        </a>
      </EmojiHero>
    </main>
  );
}`;

const PROPS: [string, string, string][] = [
  ["title", '"Make something\\nfor humans"', 'The headline, as plain text. "\\n" starts a new line. Every letter can turn, so keep it short.'],
  ["description", "a short line", "The line under the headline. null hides it."],
  ["images", "—", "Your own pictures (URLs). When you give some, the letters turn into these, cropped round, instead of emojis. Square pictures work best."],
  ["emojis", "25 mixed emojis", "The emojis to pick from when there are no images."],
  ["count", "10", "How many random letters turn, one by one, when it first comes on screen. 0 skips the opening."],
  ["hover", "true", "Letters turn while the pointer is on them (a tap on phones). false keeps only the opening."],
  ["as", '"h1"', 'The heading tag. Use "h2" when the page already has an h1 above it.'],
  ["children", "—", "Your buttons, social proof or anything else, centred under the description."],
  ["className / style", "—", "On the section. It fills its width, pads itself and centres everything. Set a font here to change the headline's font."],
];

export default async function Docs({ info }: { info: ItemInfo }) {
  const root = process.cwd();
  const ts = await readFile(join(root, "items/emoji-hero/emoji-hero.tsx"), "utf8");
  const installPrompt = buildInstallPrompt(ts);
  const blendPrompt = buildBlendPrompt(ts);

  const [typesHtml, usageHtml] = await Promise.all([highlight(TYPES_CODE, "tsx"), highlight(USAGE, "tsx")]);

  const SECTIONS = [
    { id: "preview", title: "Preview" },
    { id: "installation", title: "Installation" },
    { id: "types", title: "Types" },
    { id: "prompts", title: "Prompts" },
    { id: "usage", title: "Usage" },
    { id: "how-it-turns", title: "How it turns" },
    { id: "props", title: "Props" },
  ];

  return (
    <DocsLayout slug="emoji-hero" sections={SECTIONS}>
      <PageTitle name={info.name} description={info.description} tags={info.tags} />

      <Showcase
        types={info.types}
        installUrl={REGISTRY_URL}
        filePath="components/ui/emoji-hero.tsx"
        preview={<EmojiHeroDemo />}
        hint={
          <>
            Watch ten letters turn as it loads, then point at any letter: it turns into an emoji until you move off it. Pick
            Images in the Type menu to see pictures instead. On a phone, tap a letter. More hero sections live in{" "}
            <Link href="/docs/hero-sections" className="font-medium text-[var(--fg)] underline decoration-[var(--line)] underline-offset-4 hover:decoration-[var(--fg)]">
              Hero sections
            </Link>
            .
          </>
        }
        files={[
          { id: "ts", label: "emoji-hero.tsx", src: "/code/emoji-hero.tsx.json" },
          { id: "js", label: "emoji-hero.jsx", src: "/code/emoji-hero.jsx.json" },
        ]}
      />

      <DocSection id="types" title="Types">
        <Lede>
          Two types. <strong className="font-medium text-[var(--fg)]">Emoji</strong> (the default) picks from 25 mixed
          emojis, or a set you give it. <strong className="font-medium text-[var(--fg)]">Images</strong> uses your own
          pictures, like team faces or product shots, cropped round: pass them in <Code>images</Code> and they replace the
          emojis.
        </Lede>
        <Tabs tabs={[{ id: "types", label: "types.tsx", copy: TYPES_CODE, body: <Html html={typesHtml} /> }]} />
      </DocSection>

      <DocSection id="prompts" title="Prompts">
        <Lede>
          Paste one into Claude Code, Cursor or any AI coding tool. <strong className="font-medium text-[var(--fg)]">Install</strong>{" "}
          adds this exact hero and asks where it goes and whether to use your own pictures or emojis.{" "}
          <strong className="font-medium text-[var(--fg)]">Blend</strong> asks four short questions (where, pictures or
          emojis, which emojis, and your words), then fits it to your product without changing the design.
        </Lede>
        <Tabs
          tabs={[
            promptTab("emoji-hero", "install", installPrompt),
            promptTab("emoji-hero", "blend", blendPrompt),
          ]}
        />
      </DocSection>

      <DocSection id="usage" title="Usage">
        <Lede>Put it at the top of a page, give it a short headline, and put your button inside.</Lede>
        <Tabs tabs={[{ id: "usage", label: "app/page.tsx", copy: USAGE, body: <Html html={usageHtml} /> }]} />
        <p className="mt-4 max-w-prose text-copy-16 text-[var(--muted)]">
          The headline takes your page&apos;s font. Colors come from your theme: it reads{" "}
          <code className="font-mono text-code-inline text-[var(--fg)]">--foreground</code> and{" "}
          <code className="font-mono text-code-inline text-[var(--fg)]">--background</code> (or{" "}
          <code className="font-mono text-code-inline text-[var(--fg)]">--fg</code> and{" "}
          <code className="font-mono text-code-inline text-[var(--fg)]">--bg</code>), so it follows light and dark mode on
          its own. Screen readers read the headline once, as plain text.
        </p>
      </DocSection>

      <DocSection id="how-it-turns" title="How it turns">
        <Lede>
          Once at least a third of it is on screen, it picks <Code>count</Code> random letters and turns them one by one,
          240ms apart, never two side by side at once. Each holds its emoji for about a second, then turns back.
        </Lede>
        <p className="mt-4 max-w-prose text-copy-16 text-[var(--muted)]">
          An emoji grows in slowly over its letter, with a small tilt and a soft shadow, while the letter fades away. It
          leaves fast. The letters themselves never move, so the line never shifts under your pointer and nothing around
          the hero is pushed. Each turn picks an emoji that isn&apos;t showing on another letter and isn&apos;t the one
          that letter showed last time. With reduced motion there is no opening, and a letter simply fades to its emoji.
        </p>
      </DocSection>

      <DocSection id="props" title="Props">
        <PropsTable rows={PROPS} />
      </DocSection>
    </DocsLayout>
  );
}
