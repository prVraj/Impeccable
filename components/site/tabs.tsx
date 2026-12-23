"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { cx } from "@/lib/utils";
import { CopyButton } from "./copy-button";
import { Html, PromptBody } from "./html";
import { readKey } from "./pro/key";
import { isProFile, ProNote, useLocked } from "./pro/pro-note";

/**
 * One tab of a code panel. Either:
 * - `body`: what it shows, sent with the page. `copy` is what Copy puts on the clipboard;
 *   leave it out when it's the same as the shown text (a prompt), and Copy reads the text
 *   off the page, so the page doesn't carry it twice.
 * - `src`: a /code/<file>.json file (app/code/[file]/route.ts), fetched only when the tab
 *   is opened. Used for component source files: they're the heaviest part of a docs page
 *   and most visitors never open Code, so they don't ride along with every page and
 *   every prefetch (2026-12-04).
 * - `prompt`: an Install or Blend prompt (make it with `promptTab` from ./html). The page shows
 *   only its first lines in a short box; the whole text loads from `src` only when someone
 *   clicks Copy or "Show full prompt" (2026-12-11).
 */
export type Tab = { id: string; label: string } & (
  | { body: ReactNode; copy?: string }
  | { src: string }
  | { prompt: { src: string; preview: string } }
);

type CodeFile = { html: string; code: string };
const files = new Map<string, Promise<CodeFile>>();

/** A file that didn't come. A Pro file refused (the key stopped, or moved to another device): ask how the key is doing. */
function refused(src: string, status: number): Promise<never> {
  if (isProFile(src) && (status === 401 || status === 403)) void readKey(true);
  return Promise.reject(status);
}

/** Start fetching a code file (if it isn't already). Safe to call as often as you like. */
export function preloadCode(src: string) {
  let p = files.get(src);
  if (!p) {
    p = fetch(src).then((r) => (r.ok ? (r.json() as Promise<CodeFile>) : refused(src, r.status)));
    p.catch(() => files.delete(src)); // a failed fetch can be tried again
    files.set(src, p);
  }
  return p;
}

/** Same, for hovering. A Pro file waits for a key, so it never starts early. */
export function warmFile(src: string) {
  if (!isProFile(src)) preloadCode(src);
}

const texts = new Map<string, Promise<string>>();

/** Fetch a whole prompt (once; later calls share the same download). */
export function loadText(src: string) {
  let p = texts.get(src);
  if (!p) {
    p = fetch(src).then((r) => (r.ok ? r.text() : refused(src, r.status)));
    p.catch(() => texts.delete(src));
    texts.set(src, p);
  }
  return p;
}

function useText(src: string | undefined, attempt: number) {
  const [state, setState] = useState<{ src: string; text?: string; failed?: boolean } | null>(null);
  useEffect(() => {
    if (!src) return;
    let live = true;
    loadText(src).then(
      (text) => live && setState({ src, text }),
      () => live && setState({ src, failed: true }),
    );
    return () => {
      live = false;
    };
  }, [src, attempt]);
  return state?.src === src ? state : null;
}

function useCode(src: string | undefined) {
  const [state, setState] = useState<{ src: string; file?: CodeFile; failed?: boolean } | null>(null);
  useEffect(() => {
    if (!src) return;
    let live = true;
    preloadCode(src).then(
      (file) => live && setState({ src, file }),
      () => live && setState({ src, failed: true }),
    );
    return () => {
      live = false;
    };
  }, [src]);
  return state?.src === src ? state : null;
}

/** Tabbed code panel with a copy button for the active tab. */
export function Tabs({ tabs, maxHeight = "28rem" }: { tabs: Tab[]; maxHeight?: string }) {
  const [active, setActive] = useState(tabs[0].id);
  const tab = tabs.find((t) => t.id === active) ?? tabs[0];
  const src = "src" in tab ? tab.src : undefined;
  const promptSrc = "prompt" in tab ? tab.prompt.src : undefined;
  // A Pro item shows a note in place of its code and prompts until a key opens it.
  const locked = useLocked(src ?? promptSrc);
  const loaded = useCode(locked ? undefined : src);
  const bodyRef = useRef<HTMLDivElement>(null);

  // Prompts: a short look until someone asks for the whole text.
  const prompt = "prompt" in tab ? tab.prompt : undefined;
  const [opened, setOpened] = useState<string[]>([]);
  const [attempt, setAttempt] = useState(0); // "Show full prompt" again after a failed load retries
  const full = useText(prompt && !locked && opened.includes(tab.id) ? prompt.src : undefined, attempt);
  const promptOpen = !!full?.text;

  // Hovering another file's tab starts its download, so the switch feels instant.
  const warm = (t: Tab) => "src" in t && warmFile(t.src);

  const copy = prompt
    ? () => loadText(prompt.src)
    : src
    ? (loaded?.file?.code ?? "")
    : "copy" in tab && tab.copy !== undefined
      ? tab.copy
      : () => bodyRef.current?.textContent ?? "";

  return (
    <div className="card overflow-hidden rounded-xl">
      <div className="flex items-center justify-between gap-2 border-b border-[var(--line)] bg-[var(--panel-2)]/60 px-2 py-1.5">
        <div className="-m-px flex min-w-0 gap-0.5 overflow-x-auto p-px" role="tablist">
          {tabs.map((t) => (
            <button
              key={t.id}
              type="button"
              role="tab"
              aria-selected={t.id === active}
              onClick={() => setActive(t.id)}
              onPointerEnter={() => warm(t)}
              onFocus={() => warm(t)}
              className={cx(
                "h-7 shrink-0 rounded-md px-2.5 text-label-12 font-semibold transition-colors",
                t.id === active
                  ? "bg-[var(--panel)] text-[var(--fg)] shadow-[0_0_0_1px_var(--line)]"
                  : "text-[var(--muted)] hover:text-[var(--fg)]",
              )}
            >
              {t.label}
            </button>
          ))}
        </div>
        {!locked && <CopyButton text={copy} toast={copyToast(tab.label)} />}
      </div>
      {/* tabIndex: keyboard users can focus the box and scroll it with the arrow keys.
          A file still on its way keeps the box at full height, so nothing below jumps. */}
      <div
        ref={bodyRef}
        tabIndex={0}
        aria-busy={(src && !locked && !loaded) || (prompt && opened.includes(tab.id) && !full) ? true : undefined}
        className={cx("p-4 text-code-13", locked && "grid items-center", prompt && !locked && !promptOpen ? "overflow-hidden" : "overflow-auto")}
        style={{ maxHeight, minHeight: src && !loaded?.file ? maxHeight : undefined }}
      >
        {locked ? (
          <ProNote src={(src ?? promptSrc)!} what={prompt ? "The prompt" : "The code"} />
        ) : prompt ? (
          promptOpen ? (
            <PromptBody text={full.text!} />
          ) : (
            <PromptPreview
              text={prompt.preview}
              loading={opened.includes(tab.id) && !full}
              failed={!!full?.failed}
              onOpen={() => {
                setOpened((o) => (o.includes(tab.id) ? o : [...o, tab.id]));
                setAttempt((a) => a + 1);
              }}
            />
          )
        ) : "body" in tab ? (
          tab.body
        ) : loaded?.file ? (
          <Html html={loaded.file.html} />
        ) : loaded?.failed ? (
          <p className="text-copy-14 text-[var(--muted)]">This file didn&apos;t load. Check your connection and open Code again.</p>
        ) : null}
      </div>
    </div>
  );
}

/**
 * The short look at a prompt: its first lines, fading out, and a button that loads the rest.
 * The fade is a mask, so it works on any background in light and dark.
 */
function PromptPreview({ text, loading, failed, onOpen }: { text: string; loading: boolean; failed: boolean; onOpen: () => void }) {
  return (
    <div>
      <div
        className="overflow-hidden"
        style={{ maxHeight: "10rem", maskImage: "linear-gradient(to bottom, #000 35%, transparent)", WebkitMaskImage: "linear-gradient(to bottom, #000 35%, transparent)" }}
        aria-hidden="true"
      >
        <PromptBody text={text} />
      </div>
      <p className="sr-only">This is the start of the prompt. Copy puts the whole prompt on your clipboard.</p>
      {/* Plain text, centered under the faded lines. */}
      <div className="flex flex-col items-center gap-1 text-center" style={{ marginTop: "0.25rem" }}>
        <button
          type="button"
          onClick={onOpen}
          disabled={loading}
          className="press rounded-md px-2 py-1 text-label-12 font-medium text-[var(--muted)] transition-colors hover:text-[var(--fg)]"
          style={loading ? { opacity: 0.6 } : undefined}
        >
          {loading ? "Loading…" : "Show full prompt"}
        </button>
        {failed && <span className="text-copy-14 text-[var(--muted)]">It didn&apos;t load. Check your connection and try again.</span>}
      </div>
    </div>
  );
}

/** What the copy toast says for a tab: a prompt, a file of code, or anything else by its name. */
function copyToast(label: string) {
  if (/prompt$/i.test(label)) return { title: "Prompt copied", line: `${label} copied to clipboard. Paste it into your AI tool.` };
  if (/[./]/.test(label)) return { title: "Code copied", line: `${label} copied to clipboard.` };
  return { title: "Copied", line: `${label} copied to clipboard.` };
}
