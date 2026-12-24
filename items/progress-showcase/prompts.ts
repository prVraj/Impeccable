/* ---------- Progress showcase ----------
 * Install: adds the exact card; asks only where it goes and which steps it shows.
 * Blend: asks four short questions, then fits it through the component's own props. */

const SHOWCASE_ONE_LINE = `A small floating card that walks someone through setting up a product. Folded, it shows the title, how far they are and what comes next. Open, it lists the steps in groups, one group open at a time. A step is to do (a dashed circle, with a button if it needs one), in review (a clock and a small badge) or done (a circle that draws itself closed, with a check). When the last step of a group is done, the next group opens by itself. A locked group says what opens it, and its lock lifts when that happens. When every step is done, the card folds itself to one line. Progress shows as one bar, one segment per step, or a ring around the number.`;

const SHOWCASE_SHARED_BUILD = `## Fastest path

If this project has a \`components.json\` (shadcn), run \`npx shadcn@latest add https://impeccable-ui.com/r/progress-showcase.json\`.
If the command succeeds, only fix import paths to match this project and skip ahead. If it fails or there is no \`components.json\`, build it by hand as below.

## Build it

- Stack: React 19 with TypeScript. No other packages: the icons are inline SVG and every animation is CSS. On React 18, change the two \`inert={...}\` lines to \`inert={... ? "" : undefined}\` and tell me you did.
- JavaScript project? Name the file \`progress-showcase.jsx\` and remove the type annotations; nothing else changes.
- Create this file, in this project's usual place for components:
  - \`components/ui/progress-showcase.tsx\`
- Keep these exports and their names: \`ProgressShowcase\`, \`ProgressShowcaseProps\`, \`ProgressGroup\`, \`ProgressStep\`, \`ProgressStatus\`.
- Keep \`"use client"\` at the top in Next.js App Router projects. In other setups it is harmless.
- Keep the tuning values at the top exactly as written: \`SOFT\`, \`LEAVE\`, \`GLIDE\`, \`UNFOLD_MS\`, \`FOLD_MS\`, \`OPEN_MS\`, \`CLOSE_MS\`, \`ROW_MS\`, \`STAGGER\`, \`PROGRESS_MS\`, \`PROGRESS_WAIT\`, \`ADVANCE_WAIT\`, \`FINISH_WAIT\`, \`ENTER_MS\`, \`EXIT_MS\`, \`R\`, \`RING_R\` and the \`CSS\` block. They are the design and its timing.
- Keep the fallbacks: with \`prefers-reduced-motion: reduce\` everything changes at once. Folded groups are \`inert\`, so keyboards and screen readers skip them. After a step's button is pressed the keyboard moves to the next button, Escape folds the card, and each finished step is read aloud.`;

const SHOWCASE_HOW = `## How the card works

Read this before you touch anything, so you know what the code does and why it must stay as it is.

1. **The steps are mine, the card only shows them.** It never changes a step itself. Pressing a button calls \`onAction\` with the step's id; my code saves it and passes new \`groups\` back, and the card animates the difference. So it can't say "done" when my product disagrees.
2. **Progress.** Done steps out of all steps, locked groups included. It shows 100% only when everything is done. When a step finishes, the check draws first (0.26 seconds), then the bar, segments or ring glide for 0.9 seconds while the number counts up with them.
3. **Opening and folding.** The card opens in 0.62 seconds while the groups rise in one after another, 45ms apart, and folds faster, in 0.38. The height follows what is inside, so long labels and extra steps just work. The clipping sits on \`.ips-fold\`, not on its child: halfway through, the grid row is shorter than the fold, and clipping the child would show a gap.
4. **One group at a time.** When one group opens as another closes, both take the same 0.48 seconds, so the card never dips in between. A group closed on its own takes 0.32.
5. **Moving on.** When a change leaves the open group with nothing to do, the card rests for 1 second and opens the next unlocked group that has something to do. It only reacts to steps changing, so a finished group someone opens to look at stays open. If they closed every group, it opens nothing.
6. **Locked groups.** A group with \`locked\` text can't be opened: it sits flat, shows that text, and its lock shakes when pressed. Take \`locked\` away and the lock lifts, turns into an arrow and the group comes up like the others.
7. **The end.** When every step is done the card waits 1.7 seconds, then folds to one line with the done text.
8. **Short screens.** The groups scroll inside the card when the screen is too short, and the edge that hides more fades out with a mask.
9. **Colors.** The text and page colors are read from the theme's CSS variables (\`--foreground\` and \`--background\`, else \`--fg\` and \`--bg\`). The card and its groups are lifted from the page color by a formula that works for light and dark pages, so no theme check is needed.`;

export function installPrompt(tsSource: string) {
  return `# Progress showcase

A 1-file React component from Impeccable. Add it to this project so it works and looks exactly like the source below, in the one place I choose, and change nothing else.

${SHOWCASE_ONE_LINE}

## Before you build: one question

Look through this project first: the first screen people land on after signing up (a dashboard or home), any onboarding, setup checklist or empty state it already has, and where the code already knows that a setup step is done (a connected account, a first project, a verified email). Then ask me this in one message and wait for my answer:

- **Where should it go, and which steps does it show?** Suggest the 1–3 spots it fits best from my code, usually the bottom corner of the dashboard. For each one, name 2 to 4 groups with 2 to 4 steps each, and the existing state you would read to mark each step to do, in review or done. I can pick one or name another.
  *Why: the card is only honest when its steps come from real state, and it only helps where people start.*

Ask nothing else. If I say *skip*, use the best suggestion.

## Keep it as it is

The folded line and the open groups, the three step icons and how they draw, the button that leaves when a step is done, the next group opening by itself, the lock that lifts, and the card folding when everything is done, with their timing, are the design. Keep them exactly as in the source. If something doesn't fit my project, tell me instead of changing it.

- Add only the component file and the one place I picked. If it replaces an existing setup checklist there, keep that spot's logic and remove only the old list. Don't add packages, change other files, or restyle anything.
- Don't add the demo parts from the Impeccable website: its example groups and steps, the review that approves itself (\`useSteps\`), the picture of the folded card, the "Open checklist" button, the card behind them, and the home page's TV.

${SHOWCASE_SHARED_BUILD}

## Use it

\`\`\`tsx
"use client";
import { useState } from "react";
import { ProgressShowcase, type ProgressGroup } from "@/components/ui/progress-showcase";

export function DashboardProgress({ groups, onAction }: { groups: ProgressGroup[]; onAction: (stepId: string) => void }) {
  const [open, setOpen] = useState(true);
  return (
    <div style={{ position: "fixed", right: 16, bottom: 16, zIndex: 50, width: "min(344px, calc(100vw - 32px))" }}>
      <ProgressShowcase groups={groups} onAction={onAction} open={open} onClose={() => setOpen(false)} />
    </div>
  );
}

// groups looks like this:
// [{ id: "start", title: "Get started", steps: [
//   { id: "email", label: "Verify your email", status: "done" },
//   { id: "team", label: "Invite your team", status: "todo", href: "/settings/team" },
//   { id: "docs", label: "Read the guide", status: "todo", action: true },
// ]}, { id: "live", title: "Go live", locked: "Unlocks once your email is verified", steps: [...] }]
\`\`\`

- Give every step an \`id\` that is unique in the whole card and never changes, so each one keeps its own animation.
- Use \`action\` only for steps people tick off themselves. Steps my product can check on its own get no button, just an \`href\` to where they get done.
- Change a step's \`status\` to animate it. Don't remount the card to update it, or nothing animates.
- Remember that someone closed the card where my project already keeps such choices. If it has no such place, tell me; don't add one.

${SHOWCASE_HOW}

## Check

- It type-checks and the page renders with no console errors.
- Folded, it shows the title, the percentage and what comes next. Open it and the groups rise in one after another. Finishing a step draws its check, then the progress glides and the number counts up. Finish the last step of a group and, about 1 second later, the next group opens. Finish everything and it folds itself to one line.
- It looks right in light and dark mode (check both): the groups stand out from the card in each.
- It works with a finger on a phone: every button is easy to tap, nothing scrolls sideways, and it stays inside the screen.
- With \`prefers-reduced-motion: reduce\`, everything changes at once and still works.
- Nothing else on the site looks or behaves differently.
- Finish with a short report: the files you added or changed, where it's placed, and every place where you had to do something differently from the source, and why.

## Source

The reference implementation. Copy it as-is, then apply only the changes listed above.

### \`components/ui/progress-showcase.tsx\`

\`\`\`tsx
${tsSource.trimEnd()}
\`\`\`
`;
}

export function blendPrompt(tsSource: string) {
  return `# Progress showcase, fitted to your brand

A 1-file React component from Impeccable. Add it to this project and fit it to the brand like a missing puzzle piece: it should look like it was always part of the product. It goes in the one place I choose, and nothing else changes.

${SHOWCASE_ONE_LINE} The full source is at the end of this prompt.

## First: look, ask once, then build

1. Look through this project first: the first screen people land on after signing up, any onboarding, setup checklist or empty state it already has, where the code already knows that a setup step is done, the way it writes short UI text, its theme colors and its light and dark mode.
2. Tell me in two or three lines what you found, then ask these questions in **one message**. Give each one options, mark your suggestion and keep its one-line why, so I know what each answer changes. Ask nothing else:
   1. **Where should it go, and which steps does it show?** Suggest the 1–3 spots it fits best, usually the bottom corner of the dashboard, with 2 to 4 groups of 2 to 4 steps each and the state you would read for each step.
      *Why: the card is only honest when its steps come from real state, and it only helps where people start.*
   2. **How should progress show?** One bar (suggested, the calmest), one segment per step (people see exactly which ones are missing), or a ring around the number (the smallest when folded).
      *Why: it is the part people see all day while the card is folded, so it should match how much detail my product likes to show.*
   3. **The words?** Keep "Publish Checklist", "Up next:", "Mark as done", "In review" and "You're all set." (suggested), or the same in my product's voice and language.
      *Why: these are the only words the card adds besides my steps, so they should sound like the rest of my product.*
   4. **The colors?** Keep green for progress and blue for in review (suggested, people know them), or name which of my existing color variables you'd use for each, like my success or brand color.
      *Why: progress is the one strong color on the card, so it decides if the card feels like mine; text and surfaces follow my theme already.*
   If I say *skip*, use your suggestions.
3. After I answer, show a brief of about 5 lines: the place and steps, how progress shows, the words, the colors, and "everything else is kept as designed". Ask whether to save the brief to \`impeccable.md\` in the project (add a section if the file exists) or keep it in this chat only. Default: chat only.
4. Build only after I say go.

## What you may change, and what you may not

**You may change** (only through my answers):

- The place and steps: where the component is rendered, and \`groups\` (titles, labels, each status from my existing state, \`action\`, \`href\` and \`locked\`), with \`onAction\` wired to where my product saves them.
- How progress shows: \`variant\`.
- The words: \`title\`, \`nextLabel\`, \`actionLabel\`, \`reviewLabel\` and \`doneLabel\`.
- The colors: \`color\` and \`reviewColor\`, as my theme's CSS variables.

All of these are props the component already has, so the component file itself stays as written.

**Locked**

- The folded line and the open groups, the three step icons and how they draw, the button that leaves when a step is done, the next group opening by itself, the lock that lifts, and the card folding when everything is done, with their sizes and timing, stay exactly as in the source. If something doesn't fit my product, tell me instead of changing it.

- No new packages, no changes to files other than the component and the place I picked, no restyling, and none of the website's demo parts (its example groups and steps, the review that approves itself, the picture of the folded card, the "Open checklist" button, the card behind them and the home page's TV).

${SHOWCASE_SHARED_BUILD}

## Fit it to the brand

Apply my answers through the component's own props:

\`\`\`tsx
"use client";
import { useState } from "react";
import { ProgressShowcase, type ProgressGroup } from "@/components/ui/progress-showcase";

// From my brief. Leave out any prop that stays at its default.
export function DashboardProgress({ groups, onAction }: { groups: ProgressGroup[]; onAction: (stepId: string) => void }) {
  const [open, setOpen] = useState(true);
  return (
    <div style={{ position: "fixed", right: 16, bottom: 16, zIndex: 50, width: "min(344px, calc(100vw - 32px))" }}>
      <ProgressShowcase
        groups={groups}
        onAction={onAction}
        variant="segments"
        title="Get started"
        actionLabel="Done"
        color="var(--primary)" // my theme's variable, not hex
        open={open}
        onClose={() => setOpen(false)}
      />
    </div>
  );
}
\`\`\`

- Read colors from my theme's CSS variables or Tailwind tokens; never copy hex values. If a variable holds bare channels (like \`222 47% 11%\`), wrap it as \`hsl(var(--name))\`. If my \`--foreground\` and \`--background\` hold bare channels, set \`--ips-fg\` and \`--ips-bg\` through \`style\` with the wrapped versions.
- Give every step an \`id\` that is unique in the whole card and never changes. Change a step's \`status\` to animate it; don't remount the card.
- Use \`action\` only for steps people tick off themselves. Steps my product can check on its own get no button, just an \`href\` to where they get done.
- Remember that someone closed the card where my project already keeps such choices. If it has no such place, tell me; don't add one.

${SHOWCASE_HOW}

## Check

- It type-checks and the page renders with no console errors.
- My steps show with my words, and their states follow my real state. Finishing a step draws its check, then the progress glides in my chosen color and form while the number counts up. Finish the last step of a group and, about 1 second later, the next group opens. Finish everything and it folds itself to one line.
- It looks right in light and dark mode (check both), with my colors readable in each.
- It works with a finger on a phone: every button is easy to tap, nothing scrolls sideways, and it stays inside the screen.
- With \`prefers-reduced-motion: reduce\`, everything changes at once and still works.
- Nothing else on the site looks or behaves differently.
- Finish with a short report: the files you added or changed, what you set from my answers, and every place where you had to do something differently from the source, and why.

## Source

The reference implementation. Copy it as-is, then apply only the changes listed above.

### \`components/ui/progress-showcase.tsx\`

\`\`\`tsx
${tsSource.trimEnd()}
\`\`\`
`;
}
