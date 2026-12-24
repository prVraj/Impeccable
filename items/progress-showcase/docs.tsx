import { readFile } from "node:fs/promises";
import { join } from "node:path";
import Link from "@/components/site/link";
import { DocsLayout } from "@/components/site/docs-layout";
import { Code, DocSection, Lede, PageTitle, PropsTable } from "@/components/site/doc-parts";
import { ProgressShowcaseDemo, ProgressShowcaseTypesDemo } from "./demo";
import { Showcase } from "@/components/site/showcase";
import { Tabs } from "@/components/site/tabs";
import { Html, promptTab } from "@/components/site/html";
import { highlight } from "@/lib/highlight";
import { blendPrompt as buildBlendPrompt, installPrompt as buildInstallPrompt } from "./prompts";
import type { ItemInfo } from "@/lib/site";

const REGISTRY_URL = "https://impeccable-ui.com/r/progress-showcase.json";

const USAGE = `"use client";
import { useState } from "react";
import { ProgressShowcase, type ProgressGroup } from "@/components/ui/progress-showcase";

const START: ProgressGroup[] = [
  {
    id: "start",
    title: "Add your first item",
    steps: [
      { id: "pick", label: "Pick a component", status: "done", href: "/components" },
      { id: "review", label: "Design review", status: "review" },
      { id: "phone", label: "Try it on a phone", status: "todo", action: true },
    ],
  },
  {
    id: "ship",
    title: "Go live",
    locked: "Unlocks once the design review is approved", // remove it to unlock the group
    steps: [{ id: "publish", label: "Ship it to humans", status: "todo", action: "Publish" }],
  },
];

export function DashboardProgress() {
  const [groups, setGroups] = useState(START);
  const [open, setOpen] = useState(true);

  // Save the step where your product keeps it, then pass the new groups back.
  const finish = (stepId: string) =>
    setGroups((all) =>
      all.map((g) => ({ ...g, steps: g.steps.map((s) => (s.id === stepId ? { ...s, status: "done" } : s)) })),
    );

  return (
    <div style={{ position: "fixed", right: 16, bottom: 16, zIndex: 50, width: "min(344px, calc(100vw - 32px))" }}>
      <ProgressShowcase groups={groups} onAction={finish} open={open} onClose={() => setOpen(false)} />
    </div>
  );
}`;

const TYPES = `<ProgressShowcase groups={groups} />                      // one bar
<ProgressShowcase groups={groups} variant="segments" />   // one segment per step
<ProgressShowcase groups={groups} variant="ring" />       // a ring around the number`;

const PROPS: [string, string, string][] = [
  ["groups", "—", 'The groups, in order. Each one is { id, title, steps, locked? }. Give locked a short line saying what opens the group; leave it out and the group is open.'],
  ["groups[].steps", "—", 'The steps, in order. Each one is { id, label, status, action?, href? }. status is "todo", "review" or "done". action shows a button while the step is to do (true, or your own words). href makes the name a link.'],
  ["onAction", "—", "Runs when a step's button is pressed, with the step's id and its group's id. Save it, then pass the new groups back; the card animates the change."],
  ["variant", '"bar"', 'How progress shows: "bar", "segments" (one per step) or "ring".'],
  ["title", '"Publish Checklist"', "The name at the top, also read by screen readers."],
  ["color", "green", "The progress and the finished checks. Any CSS color, including var(--…)."],
  ["reviewColor", "blue", "The clock and badge of a step in review. Any CSS color."],
  ["defaultExpanded", "false", "Start with the steps showing."],
  ["expanded / onExpandedChange", "—", "Open or fold it from your own code. Leave expanded out and the card keeps track itself."],
  ["defaultGroup", "first with a step to do", "Id of the group that starts open."],
  ["open", "true", "Show or hide the whole card. It arrives and leaves with its own animation, and comes back as it was."],
  ["onClose", "—", "Runs when the close button is pressed. Without it there is no close button."],
  ["actionLabel, nextLabel, reviewLabel, doneLabel", '"Mark as done", "Up next:", "In review", "You\'re all set."', "The words on the card."],
  ["className / style", "—", "On the card. It fills the width it is given, up to 344px."],
];

export default async function Docs({ info }: { info: ItemInfo }) {
  const root = process.cwd();
  const ts = await readFile(join(root, "items/progress-showcase/progress-showcase.tsx"), "utf8");
  const installPrompt = buildInstallPrompt(ts);
  const blendPrompt = buildBlendPrompt(ts);

  const [typesHtml, usageHtml] = await Promise.all([highlight(TYPES, "tsx"), highlight(USAGE, "tsx")]);

  const SECTIONS = [
    { id: "preview", title: "Preview" },
    { id: "installation", title: "Installation" },
    { id: "types", title: "Types" },
    { id: "prompts", title: "Prompts" },
    { id: "usage", title: "Usage" },
    { id: "how-it-moves", title: "How it moves" },
    { id: "props", title: "Props" },
  ];

  const hint = (
    <>
      Press Open checklist and it arrives in the bottom right corner of this page. Then press Mark as done and watch the
      next group open by itself. Finish them all and the last group unlocks.
    </>
  );

  return (
    <DocsLayout slug="progress-showcase" sections={SECTIONS}>
      <PageTitle name={info.name} description={info.description} tags={info.tags} />

      <Showcase
        types={info.types}
        installUrl={REGISTRY_URL}
        filePath="components/ui/progress-showcase.tsx"
        preview={<ProgressShowcaseDemo />}
        hint={hint}
        files={[
          { id: "ts", label: "progress-showcase.tsx", src: "/code/progress-showcase.tsx.json" },
          { id: "js", label: "progress-showcase.jsx", src: "/code/progress-showcase.jsx.json" },
        ]}
      />

      <DocSection id="types" title="Types">
        <Lede>
          Three ways to show the same progress. <strong className="font-medium text-[var(--fg)]">Bar</strong> is the
          default. <strong className="font-medium text-[var(--fg)]">Segments</strong> gives every step its own piece, so
          people see which ones are missing, and a step in review is half lit.{" "}
          <strong className="font-medium text-[var(--fg)]">Ring</strong> puts the number inside a circle and is the
          smallest when folded.
        </Lede>
        <ProgressShowcaseTypesDemo />
        <div className="mt-4">
          <Tabs tabs={[{ id: "types", label: "types.tsx", copy: TYPES, body: <Html html={typesHtml} /> }]} />
        </div>
      </DocSection>

      <DocSection id="prompts" title="Prompts">
        <Lede>
          Paste one into Claude Code, Cursor or any AI coding tool. <strong className="font-medium text-[var(--fg)]">Install</strong>{" "}
          adds this exact card and asks only where it goes and which steps it shows.{" "}
          <strong className="font-medium text-[var(--fg)]">Blend</strong> asks four short questions (where and which
          steps, how progress shows, the words, and the colors), then fits it to your product without changing how it
          moves.
        </Lede>
        <Tabs
          tabs={[
            promptTab("progress-showcase", "install", installPrompt),
            promptTab("progress-showcase", "blend", blendPrompt),
          ]}
        />
      </DocSection>

      <DocSection id="usage" title="Usage">
        <Lede>
          Build <Code>groups</Code> from what your product already knows, and change a step&apos;s <Code>status</Code> to
          move it along. The card has no place of its own, so put it in a fixed corner like here, or inside a page.
        </Lede>
        <Tabs tabs={[{ id: "usage", label: "dashboard-progress.tsx", copy: USAGE, body: <Html html={usageHtml} /> }]} />
        <p className="mt-4 max-w-prose text-copy-16 text-[var(--muted)]">
          For work that runs on its own, one step after another, use{" "}
          <Link href="/docs/task-progress" className="text-[var(--fg)] underline underline-offset-4">
            Task progress
          </Link>{" "}
          instead.
        </p>
      </DocSection>

      <DocSection id="how-it-moves" title="How it moves">
        <Lede>It arrives calmly, folds quickly, and always shows what changed before it moves on.</Lede>
        <p className="mt-4 max-w-prose text-copy-16 text-[var(--muted)]">
          Folded, the card is three things: the title, how far you are and what comes next. Open it and it grows in 0.62
          seconds while the groups rise in one after another; fold it and it closes in 0.38. One group is open at a time.
          When you switch, the old one closes at the same speed as the new one opens, so the card never dips in between.
          Mark a step as done and the dashed circle draws itself closed, a check draws inside it and the button fades
          away. Then the progress glides forward while the number counts up with it. When that was the last thing to do
          in a group, it rests for a second and the next group opens on its own. A locked group says what opens it: press
          it and the lock shakes its head, and once it unlocks the lock lifts open and turns into an arrow. When every
          step is done, the card waits a moment and folds itself to one line. On a short screen the groups scroll inside
          the card and fade at the edge that hides more. With reduced motion everything changes at once.
        </p>
      </DocSection>

      <DocSection id="props" title="Props">
        <PropsTable rows={PROPS} />
      </DocSection>
    </DocsLayout>
  );
}
