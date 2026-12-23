"use client";

import {
  cloneElement,
  isValidElement,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type ReactElement,
  type ReactNode,
} from "react";
import { createPortal } from "react-dom";
import { cx } from "@/lib/utils";
import type { ItemType } from "@/lib/site";
import { scrollToElement } from "@/lib/scroll";
import { Cancel01Icon, CommandLineIcon, PictureInPictureOnIcon } from "./hugeicons";
import { Button } from "./button";
import { InstallCommand } from "./install-command";
import { SquareField } from "./square-field";
import { askForPro, itemOf, useKey } from "./pro/key";
import { Tabs, warmFile, type Tab } from "./tabs";
import { TypePicker } from "./type-picker";
import { useViewport, ViewportStage, ViewportToolbar } from "./viewport";

const VIEWS = [
  { id: "preview", label: "Preview", Icon: PictureInPictureOnIcon },
  { id: "code", label: "Code", Icon: CommandLineIcon },
] as const;

type View = (typeof VIEWS)[number]["id"];

/**
 * The top of every component page: a Preview | Code switch over one box,
 * and the install command right under it, so everything to copy sits together.
 * On the right of the switch: preview width (desktop, tablet, mobile, or drag
 * the handle), reset and fullscreen.
 *
 * Items with two or more `types` (from their info.ts) also get a Type dropdown
 * right after Code. Picking a type remounts the preview with that type, at
 * whatever width is chosen, so visitors can see each one for themselves. The
 * main demo gets `type` (the picked id) and `onTypeChange`, so a demo with its
 * own type switch can keep the dropdown in step.
 */
export function Showcase({
  preview,
  files,
  hint,
  installUrl,
  filePath,
  types,
}: {
  preview: ReactNode;
  /** The item's types (info.types). Two or more show the Type dropdown. */
  types?: ItemType[];
  hint?: ReactNode;
  files: Tab[];
  /** Where the install command points. Pro items have none. */
  installUrl?: string;
  filePath: string;
}) {
  const [view, setView] = useState<View>("preview");
  const warmCode = () => {
    const first = files[0];
    if (first && "src" in first) warmFile(first.src);
  };
  // A Pro item has no install command: that tool can't send a key, so it can't fetch the file.
  const pro = files.map((f) => ("src" in f ? itemOf(f.src) : undefined)).find(Boolean);
  const key = useKey();
  const openCode = () => {
    setView("code");
    // No key here: the plans come up right away, over the note that stands in for the code.
    if (pro && (key.status === "none" || key.status === "off")) askForPro({ item: pro });
  };
  const previewRef = useRef<HTMLDivElement>(null);
  // The code box takes the preview's height, so the page below doesn't jump.
  const [height, setHeight] = useState(448);
  const vp = useViewport();
  const hasTypes = !!types && types.length > 1;
  const [type, setType] = useState(types?.[0]?.id ?? "");
  // Counts picks from the dropdown, so only those fade the new type in.
  const [picks, setPicks] = useState(0);

  // A pick from the dropdown starts that type fresh (like Reset) and shows the preview.
  const pickType = (id: string) => {
    setType(id);
    setView("preview");
    vp.reset();
    setPicks((n) => n + 1);
  };

  // The new type comes in calm: a soft fade, not a cut.
  useEffect(() => {
    if (!picks || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const el = previewRef.current?.querySelector<HTMLElement>("[data-viewport-demo]");
    el?.animate(
      [
        { opacity: 0, filter: "blur(4px)" },
        { opacity: 1, filter: "blur(0px)" },
      ],
      { duration: 420, easing: "cubic-bezier(0.23, 1, 0.32, 1)" },
    );
  }, [picks]);

  const shown =
    hasTypes && isValidElement(preview)
      ? cloneElement(
          preview as ReactElement<{
            type?: string;
            onTypeChange?: (id: string) => void;
          }>,
          {
            type,
            onTypeChange: setType,
          },
        )
      : preview;

  // Fullscreen is for trying the component, so it always shows the preview.
  useEffect(() => {
    if (vp.full) setView("preview");
  }, [vp.full]);

  // Lift Close into the top layer as it opens, then focus it (Esc or Enter closes).
  const closeRef = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    const el = closeRef.current;
    if (!vp.full || !el) return;
    if (typeof el.showPopover === "function" && !el.matches(":popover-open")) el.showPopover();
    el.querySelector<HTMLElement>("[aria-label='Close fullscreen']")?.focus({
      preventScroll: true,
    });
  }, [vp.full]);

  useLayoutEffect(() => {
    const el = previewRef.current;
    if (!el) return;
    const ro = new ResizeObserver(() => setHeight(Math.max(360, el.offsetHeight)));
    ro.observe(el);
    return () => ro.disconnect();
  }, [view]);

  return (
    <section id="preview" className="mt-10 scroll-mt-20">
      <div
        className={cx(
          vp.full ? "fixed inset-0 z-[70] flex flex-col overflow-auto bg-[var(--bg)] p-4 pt-16 sm:p-6 sm:pt-20" : "showcase-frame",
        )}
      >
        {/* Close stays where it always was (top right, the item starts below it)
            and always on top, so you can always get back: it sits in the browser's
            top layer, above any z-index an item uses, with the highest z-index as
            the fallback. The top-layer resets are inline, so they never wait on
            a stylesheet rebuild. */}
        {vp.full &&
          createPortal(
            <div
              ref={closeRef}
              popover="manual"
              className="fixed top-3 right-3 sm:top-5 sm:right-5"
              style={{
                zIndex: 2147483647,
                left: "auto",
                bottom: "auto",
                margin: 0,
                padding: 0,
                border: 0,
                background: "transparent",
                overflow: "visible",
                color: "var(--fg)",
                display: "flex",
                alignItems: "center",
                gap: 8,
              }}
            >
              {hasTypes && <TypePicker types={types!} value={type} onChange={pickType} align="end" />}
              <div className="rounded-xl bg-[var(--panel-2)] p-1 shadow-[inset_0_0_0_1px_var(--line)]">
                <Button
                  hierarchy="secondary"
                  size="sm"
                  aria-label="Close fullscreen"
                  onClick={vp.closeFull}
                  leading={<Cancel01Icon size={16} />}
                >
                  Close
                  <kbd className="ml-1 hidden rounded-md bg-[var(--panel-2)] px-1.5 py-0.5 font-sans text-label-11 font-medium text-[var(--muted)] shadow-[inset_0_0_0_1px_var(--line)] sm:inline">
                    Esc
                  </kbd>
                </Button>
              </div>
            </div>,
            document.body,
          )}
        {/* Phones: the Type dropdown gets its own row under the switch, so nothing squeezes.
            Wider: it sits right after Code. */}
        <div className={cx("flex flex-wrap items-center justify-between gap-x-2 gap-y-2", vp.full && "hidden")}>
          <div
            role="tablist"
            aria-label="Show preview or code"
            className="relative inline-grid w-fit grid-cols-2 rounded-xl p-1"
          >
            <span
              aria-hidden="true"
              className="card absolute inset-y-1 left-1 w-[calc(50%-4px)] rounded-lg transition-transform duration-300 ease-[var(--ease-out)] motion-reduce:transition-none"
              style={{
                transform: view === "code" ? "translateX(100%)" : "translateX(0)",
              }}
            />
            {VIEWS.map(({ id, label, Icon }) => (
              <button
                key={id}
                type="button"
                role="tab"
                aria-selected={view === id}
                aria-controls={`showcase-${id}`}
                onClick={() => (id === "code" ? openCode() : setView(id))}
                // The code files load only when Code is opened; hovering it starts that early.
                onPointerEnter={id === "code" ? warmCode : undefined}
                onFocus={id === "code" ? warmCode : undefined}
                className={cx(
                  "press relative z-10 inline-flex h-8 items-center justify-center gap-1.5 rounded-lg px-3.5 text-label-13 font-medium transition-colors duration-200",
                  view === id ? "text-[var(--fg)]" : "text-[var(--muted)] hover:text-[var(--fg)]",
                )}
              >
                <Icon size={15} />
                {label}
              </button>
            ))}
          </div>
          {hasTypes && (
            <div className="showcase-type">
              <TypePicker types={types!} value={type} onChange={pickType} />
              {/* Plain CSS, not new Tailwind classes, so a running dev server never misses it:
                  phones put it on its own row; wider, it sits right after Code (margin-right: auto
                  pushes the toolbar to the right edge instead of centring the dropdown). */}
              <style>{`.showcase-type{order:99;flex-basis:100%}@media (min-width:640px){.showcase-type{order:0;flex-basis:auto;margin-right:auto}}`}</style>
            </div>
          )}
          <ViewportToolbar vp={vp} showPreviewTools={view === "preview"} />
        </div>

        <div className={cx(vp.full ? "flex flex-1 flex-col" : "mt-2")}>
          {view === "preview" ? (
            <div
              ref={previewRef}
              id="showcase-preview"
              role="tabpanel"
              className={cx(vp.full && "flex flex-1 flex-col")}
            >
              <ViewportStage vp={vp}>{shown}</ViewportStage>
            </div>
          ) : (
            <div id="showcase-code" role="tabpanel" className="showcase-stage showcase-code">
              <Tabs tabs={files} maxHeight={`${height - 41}px`} />
            </div>
          )}
        </div>
        {/* Our square mosaic along the bottom of the frame, under the card. */}
        {!vp.full && (
          <div className="showcase-strip">
            <SquareField />
          </div>
        )}
      </div>

      <div id="installation" className="mt-6 scroll-mt-20">
        {!pro && installUrl && <InstallCommand url={installUrl} />}
        {hint && <div className="mt-3 max-w-prose px-1 text-copy-14 text-pretty text-[var(--muted)]">{hint}</div>}
        <p className="mt-2 max-w-prose px-1 text-copy-14 text-pretty text-[var(--muted)]">
          {pro ? "A Pro item. No other packages needed. Open" : "Run it in a project set up with shadcn. No other packages needed. Or open"}{" "}
          <button
            type="button"
            onPointerEnter={warmCode}
            onClick={() => {
              openCode();
              const el = document.getElementById("preview");
              if (el && el.getBoundingClientRect().top < 0) scrollToElement(el);
            }}
            className="font-medium text-[var(--fg)] underline decoration-[var(--line)] underline-offset-4 hover:decoration-[var(--fg)]"
          >
            Code
          </button>{" "}
          and copy the file into{" "}
          <code className="rounded-md bg-[var(--panel-2)] px-1.5 py-0.5 font-mono text-code-inline whitespace-nowrap text-[var(--fg)]">
            {filePath}
          </code>
          .
        </p>
      </div>
    </section>
  );
}
