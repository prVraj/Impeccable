import { isProItem } from "@/lib/pro";
import type { Tab } from "./tabs";

export function Html({ html }: { html: string }) {
  return <div className="[&_pre]:font-mono" dangerouslySetInnerHTML={{ __html: html }} />;
}

export function PromptBody({ text }: { text: string }) {
  return <pre className="font-mono text-code-13 whitespace-pre-wrap text-[var(--fg)]">{text}</pre>;
}

/** How much of a prompt the page carries: enough to fill the short box, never the source. */
const PREVIEW_CHARS = 700;

/**
 * A prompt tab for a docs page. The page carries only the first few lines of the prompt; the
 * whole text is a plain file (/prompts/<slug>.<kind>.txt, app/prompts/[file]/route.ts) that
 * loads only when someone copies it or opens it in full. Each prompt holds the full component
 * source, so this keeps about 85 KB of text off every docs page view (2026-12-11).
 * A Pro item's address starts with /pro: that marks the tab as Pro, and the file opens only for a key.
 */
export function promptTab(slug: string, kind: "install" | "blend", text: string): Tab {
  const cut = text.length > PREVIEW_CHARS ? text.slice(0, text.lastIndexOf(" ", PREVIEW_CHARS)) : text;
  return {
    id: kind,
    label: kind === "install" ? "Install prompt" : "Blend prompt",
    prompt: { src: `${isProItem(slug) ? "/pro" : ""}/prompts/${slug}.${kind}.txt`, preview: cut },
  };
}
