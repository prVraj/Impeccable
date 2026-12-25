import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { DocsLayout } from "@/components/site/docs-layout";
import { Code, DocSection, Lede, PageTitle, PropsTable } from "@/components/site/doc-parts";
import Link from "@/components/site/link";
import { ScanUploadDemo } from "./demo";
import { Showcase } from "@/components/site/showcase";
import { Tabs } from "@/components/site/tabs";
import { Html, promptTab } from "@/components/site/html";
import { highlight } from "@/lib/highlight";
import { blendPrompt as buildBlendPrompt, installPrompt as buildInstallPrompt } from "./prompts";
import type { ItemInfo } from "@/lib/site";

const REGISTRY_URL = "https://impeccable-ui.com/r/scan-upload.json";

const USAGE = `"use client";
import { ScanUpload } from "@/components/ui/scan-upload";

export function ReceiptField() {
  return (
    <ScanUpload
      name="receipt"
      // Return a promise: the bar keeps scanning until it is done.
      onScan={async (file) => {
        const body = new FormData();
        if (file) body.append("image", file);
        const answer = await fetch("/api/scan", { method: "POST", body });
        // Throw when it fails, and the field says so.
        if (!answer.ok) throw new Error("The scan failed");
      }}
      onDone={() => console.log("The whole picture shows")}
    />
  );
}`;

const PROPS: [string, string, string][] = [
  ["onScan", "—", "Runs when a scan starts, with the File (null for a src or defaultSrc picture) and the picture's address. Return a promise and the bar keeps scanning until it is done. If it fails, the picture stays as pixels and the field says so. Leave it out when there is nothing to wait for."],
  ["onDone", "—", "Runs when the scan has ended and the whole picture shows."],
  ["onChange", "—", "Called with the picked File, or null after Remove or Cancel."],
  ["name", "—", "Form field name. A picked or dropped file is sent with a normal form."],
  ["src", "—", "A picture to scan right away, like a pasted link or a sample. Every new value starts a new scan; clearing it takes the picture away."],
  ["defaultSrc", "—", "A picture that is already there, shown without a scan."],
  ["alt", '"Uploaded image"', "Alt text for the picture."],
  ["colors", "violet to sky blue", "Two colors, [top, bottom], for the pixels and the bar. Any CSS colors, including var(--…)."],
  ["pixel", "3", "Size of one pixel in px, 2 to 12. A smaller pixel shows more of the picture before the scan."],
  ["scans", "2", "How often the bar scans the pixels, down and up, before it shows the picture, 0 to 10. With onScan it keeps going for as long as the work takes."],
  ["duration", "2200", "How long the last way down takes, the one that shows the picture, in ms, 800 to 8000. The scans before it go quicker."],
  ["accept", '"image/*"', "Which files to take, like a file input's accept. Images only."],
  ["maxSize", "10 MB", "Largest file in bytes. Bigger files get a short note in the field."],
  ["aspectRatio", '"1 / 1"', "Shape of the field. It never changes size: each picture fits inside it, not cropped."],
  ["radius", "var(--radius-2xl, 1rem)", "Corners of the field. Any CSS length or token."],
  ["background", "none", "Background of the field. Any CSS background or token. By default your page shows through."],
  ["title / hint", '"Drop an image to scan"', "The two lines in the empty field. The hint names the size limit."],
  ["labels", "—", "The other short texts: drop, again, replace, remove, cancel, scanning, scanned, typeError, sizeError, openError, scanError."],
  ["className / style", "—", "Layout for the outer box. Full width up to 420px by default."],
];

export default async function Docs({ info }: { info: ItemInfo }) {
  const root = process.cwd();
  const ts = await readFile(join(root, "items/scan-upload/scan-upload.tsx"), "utf8");
  const installPrompt = buildInstallPrompt(ts);
  const blendPrompt = buildBlendPrompt(ts);

  const usageHtml = await highlight(USAGE, "tsx");

  const SECTIONS = [
    { id: "preview", title: "Preview" },
    { id: "installation", title: "Installation" },
    { id: "prompts", title: "Prompts" },
    { id: "usage", title: "Usage" },
    { id: "how-it-moves", title: "How it moves" },
    { id: "props", title: "Props" },
  ];

  return (
    <DocsLayout slug="scan-upload" sections={SECTIONS}>
      <PageTitle name={info.name} description={info.description} tags={info.tags} />

      <Showcase
        installUrl={REGISTRY_URL}
        filePath="components/ui/scan-upload.tsx"
        preview={<ScanUploadDemo />}
        hint={
          <>
            Drop your own image on the field, or pick a sample below it. The buttons on the picture scan it again, replace
            it or remove it. Your picture stays in your browser.
          </>
        }
        files={[
          { id: "ts", label: "scan-upload.tsx", src: "/code/scan-upload.tsx.json" },
          { id: "js", label: "scan-upload.jsx", src: "/code/scan-upload.jsx.json" },
        ]}
      />

      <DocSection id="prompts" title="Prompts">
        <Lede>
          Paste one into Claude Code, Cursor or any AI coding tool. <strong className="font-medium text-[var(--fg)]">Install</strong>{" "}
          adds this exact component and asks only where it goes.{" "}
          <strong className="font-medium text-[var(--fg)]">Blend</strong> asks four short questions
          (where, what the scan waits for, the colors and the words), then fits it to your product without changing how it scans.
        </Lede>
        <Tabs
          tabs={[
            promptTab("scan-upload", "install", installPrompt),
            promptTab("scan-upload", "blend", blendPrompt),
          ]}
        />
      </DocSection>

      <DocSection id="usage" title="Usage">
        <Lede>
          Give <Code>onScan</Code> the real work, like an upload or an AI call. The bar keeps scanning until it is done, then shows the picture.
        </Lede>
        <Tabs tabs={[{ id: "usage", label: "receipt-field.tsx", copy: USAGE, body: <Html html={usageHtml} /> }]} />
        <p className="mt-4 max-w-prose text-copy-16 text-[var(--muted)]">
          It shows the scan; reading or storing the image is up to your code. If you only need to show a picture nicely,{" "}
          <Link href="/docs/framed-upload" className="text-[var(--fg)] underline underline-offset-4">
            Framed Upload
          </Link>{" "}
          hangs it in a frame instead.
        </p>
      </DocSection>

      <DocSection id="how-it-moves" title="How it moves">
        <Lede>The pixels come from your own picture, so you can almost make it out before the scan shows it.</Lede>
        <p className="mt-4 max-w-prose text-copy-16 text-[var(--muted)]">
          The pixels gather from the top down in about a second and drift slowly, like light on water. A glass bar grows
          out from its middle and scans the pixels down and up, twice. Each pixel it passes lights up and slowly cools down
          again, but the picture stays hidden. Then the bar comes down once more, slower, and behind it the pixels let go of
          the picture one by one. The bar leaves quickly and only your picture is left. It draws only while it scans, and stops when it is scrolled out of view
          or the tab is hidden. With reduced motion there is no bar: the pixels stand still, then the picture fades in.
        </p>
      </DocSection>

      <DocSection id="props" title="Props">
        <PropsTable rows={PROPS} />
      </DocSection>
    </DocsLayout>
  );
}
