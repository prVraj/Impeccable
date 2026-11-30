import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { DocsLayout } from "@/components/site/docs-layout";
import { Code, DocSection, Lede, PageTitle, PropsTable } from "@/components/site/doc-parts";
import { StitchGridDemo, StitchGridTypesDemo } from "./demo";
import { Showcase } from "@/components/site/showcase";
import { Tabs } from "@/components/site/tabs";
import { Html, PromptBody } from "@/components/site/html";
import { highlight } from "@/lib/highlight";
import { blendPrompt as buildBlendPrompt, installPrompt as buildInstallPrompt } from "./prompts";
import type { ItemInfo } from "@/lib/site";

const REGISTRY_URL = "https://impeccable-ui.com/r/stitch-grid.json";

const TYPES_CODE = `<StitchGrid />              // type="fade": clear at the top, gone by the bottom (the default)
<StitchGrid type="full" />  // even over the whole box`;

const USAGE = `import { StitchGrid } from "@/components/ui/stitch-grid";

export function Hero() {
  return (
    <StitchGrid className="flex min-h-[560px] flex-col items-center justify-center gap-6 bg-background px-6">
      <h1 className="text-5xl font-semibold tracking-tight">Animations that blend right in</h1>
      <a href="/components" className="rounded-full border px-5 py-2.5">
        Browse components
      </a>
    </StitchGrid>
  );
}`;

const PAGE_USAGE = `// Behind a whole page: fixed to the screen, under everything.
<StitchGrid type="full" className="fixed inset-0 -z-10" />`;

const PROPS: [string, string, string][] = [
  ["type", '"fade"', '"fade" is clear at the top and fades out toward the bottom. "full" covers the whole box evenly.'],
  ["size", "72", "Size of one square, in px (8 to 400). Rounded to fit whole dashes, so a dash always starts at a corner."],
  ["dash", "3", "Length of one dash, in px (1 to 40). The space between dashes is the same length."],
  ["color", "the text color", "Color of the lines. They are drawn at 12% of it, so pass a full color."],
  ["children", "—", "Your content. It sits above the grid and works as normal: text can be selected and buttons clicked."],
  ["className / style", "—", "On the box. Give it a size (or fill its parent), and a background color if you want one: the grid has none."],
];

export default async function Docs({ info }: { info: ItemInfo }) {
  const root = process.cwd();
  const ts = await readFile(join(root, "items/stitch-grid/stitch-grid.tsx"), "utf8");
  const js = await readFile(join(root, "generated/js/stitch-grid/stitch-grid.jsx"), "utf8");
  const installPrompt = buildInstallPrompt(ts);
  const blendPrompt = buildBlendPrompt(ts);

  const [tsHtml, jsHtml, typesHtml, usageHtml, pageHtml] = await Promise.all([
    highlight(ts, "tsx"),
    highlight(js, "jsx"),
    highlight(TYPES_CODE, "tsx"),
    highlight(USAGE, "tsx"),
    highlight(PAGE_USAGE, "tsx"),
  ]);

  const SECTIONS = [
    { id: "preview", title: "Preview" },
    { id: "installation", title: "Installation" },
    { id: "types", title: "Types" },
    { id: "prompts", title: "Prompts" },
    { id: "usage", title: "Usage" },
    { id: "how-it-looks", title: "How it looks" },
    { id: "props", title: "Props" },
  ];

  const hint = <>It is meant to be still. The grid is clear at the top and slowly fades away, so the headline gets the attention.</>;

  return (
    <DocsLayout slug="stitch-grid" sections={SECTIONS}>
      <PageTitle name={info.name} description={info.description} tags={info.tags} />

      <Showcase

        types={info.types}
        installUrl={REGISTRY_URL}
        filePath="components/ui/stitch-grid.tsx"
        preview={<StitchGridDemo />}
        hint={hint}
        files={[
          { id: "ts", label: "stitch-grid.tsx", copy: ts, body: <Html html={tsHtml} /> },
          { id: "js", label: "stitch-grid.jsx", copy: js, body: <Html html={jsHtml} /> },
        ]}
      />

      <DocSection id="types" title="Types">
        <Lede>
          Two types. <strong className="font-medium text-[var(--fg)]">Fade</strong> (the default) is clear at the top and
          fades away toward the bottom, for a minimal, clean look behind a hero.{" "}
          <strong className="font-medium text-[var(--fg)]">Full</strong> covers the whole box evenly, a single section or
          the whole screen.
        </Lede>
        <StitchGridTypesDemo />
        <div className="mt-4">
          <Tabs tabs={[{ id: "types", label: "types.tsx", copy: TYPES_CODE, body: <Html html={typesHtml} /> }]} />
        </div>
      </DocSection>

      <DocSection id="prompts" title="Prompts">
        <Lede>
          Paste one into Claude Code, Cursor or any AI coding tool. <strong className="font-medium text-[var(--fg)]">Install</strong>{" "}
          adds this exact background and asks only which section it goes behind.{" "}
          <strong className="font-medium text-[var(--fg)]">Blend</strong> asks three short questions (where, fade or full
          with the square size, and the color), then fits it to your brand without changing the look.
        </Lede>
        <Tabs
          tabs={[
            { id: "install", label: "Install prompt", copy: installPrompt, body: <PromptBody text={installPrompt} /> },
            { id: "blend", label: "Blend prompt", copy: blendPrompt, body: <PromptBody text={blendPrompt} /> },
          ]}
        />
      </DocSection>

      <DocSection id="usage" title="Usage">
        <Lede>Wrap a section&apos;s content in it and give it a size. Everything inside sits above the grid.</Lede>
        <Tabs tabs={[{ id: "usage", label: "hero.tsx", copy: USAGE, body: <Html html={usageHtml} /> }]} />
        <p className="mt-4 max-w-prose text-copy-16 text-[var(--muted)]">
          For a whole page, leave it empty and fix it to the screen, so it stays one screen big however long the page is.
        </p>
        <div className="mt-4">
          <Tabs tabs={[{ id: "page", label: "layout.tsx", copy: PAGE_USAGE, body: <Html html={pageHtml} /> }]} />
        </div>
      </DocSection>

      <DocSection id="how-it-looks" title="How it looks">
        <Lede>
          Squares of <Code>size</Code> px, drawn with 1px lines cut into short dashes, like stitches. The lines take the
          text color at 12%, so they are dark on a light page and light on a dark one, and always quieter than your text.
        </Lede>
        <p className="mt-4 max-w-prose text-copy-16 text-[var(--muted)]">
          The grid is centred in the box on whole pixels, so both sides match and every line stays sharp, and a dash
          always starts at a corner. Nothing moves, so there is nothing to slow a phone down and nothing for reduced
          motion to turn off. It never catches a click or a text selection, and screen readers skip it.
        </p>
      </DocSection>

      <DocSection id="props" title="Props">
        <PropsTable rows={PROPS} />
      </DocSection>
    </DocsLayout>
  );
}
