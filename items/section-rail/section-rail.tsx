"use client";

/**
 * Section Rail, from Impeccable.
 *
 * A long scrolling page that always tells you where you are. Every section's
 * name waits in a small gray list at the bottom right. When a section reaches
 * the top, its name rises from the list and grows, letter by letter, into a
 * big title at the top right: the section you are in now. The title before it
 * eases down to the small gray size and sits above it. Scroll back up and it
 * all plays in reverse, quicker.
 *
 * Both places sit on calm, solid bands in the background color, so your own
 * text never runs under the names.
 *
 * Every name you can see is also a link: click a gray name at the bottom or an
 * earlier title at the top and the page glides to that section.
 *
 * A thin rail on the right carries a ruler: fine tick marks, a numbered mark
 * where each section starts, and a line that runs down with you and reads which
 * section you are in, like 02/05. Black and white only, in your text color.
 *
 * Give it a height to make it its own scroll box, or leave the height out and
 * it follows the page scroll.
 *
 * No packages. Script only decides where each name belongs; every move is a
 * CSS transition on transform and opacity, so the browser runs it smoothly off
 * the main thread.
 */

import { useEffect, useMemo, useRef, useState, type CSSProperties, type ReactNode } from "react";

export type SectionRailSection = {
  /** The section's name. It is shown in capitals, so write it as normal: "Get started". */
  title: string;
  /** What the section holds. */
  content: ReactNode;
  /** Optional id, so a link like #pricing can jump to it. */
  id?: string;
};

export type SectionRailProps = {
  /** The sections, top to bottom. */
  sections: SectionRailSection[];
  /** Makes it its own scroll box this tall: 560 (px) or any CSS length like "70vh". Leave out to follow the page scroll. */
  height?: number | string;
  /** How many earlier titles stay above the current one. Older ones fade away. Default: 2. */
  keep?: number;
  /** The ruler on the rail: tick marks, section marks and the scroll line. Default: true. */
  ruler?: boolean;
  /** Name of the scroll box for screen readers (only with a height). Default: "Sections". */
  "aria-label"?: string;
  className?: string;
  style?: CSSProperties;
};

/* ---------- the design: keep as written ---------- */

const GROW_MS = 1400; // a name rising from the list and growing into the big title: slow and calm
const GROW_EASE = "cubic-bezier(.45,0,.15,1)"; // starts softly, never jumps, then a long gentle landing
const STAGGER_MS = 32; // between letters, left to right, so the word grows like a soft wave
const SETTLE_MS = 1100; // the title before it easing down to the small gray size, and the list above moving up
const BACK_MS = 600; // every move going back when you scroll up: quicker than coming in, still smooth
const BACK_EASE = "cubic-bezier(.4,0,.2,1)"; // smooth both ends, no snap
const BACK_STAGGER_MS = 14; // between letters going back
const GLIDE_MIN = 900; // ms: a click on a name glides the page there, never faster than this
const GLIDE_MAX = 1700; // ms: and never slower than this, however far it goes
const GLIDE_PER_PX = 0.55; // ms per px of distance, between those two
const TOP_AT = 6; // px: a section counts as current when its top is this close to the top
const GIVE = 10; // px of give, so a name never flickers between two places
const TONE = 0.55; // how strong the small gray names are (share of the text color)
const LIT_IN_MS = 260; // a gray name you point at turns full strength
const LIT_OUT_MS = 160; // and lets go quicker
const FADE_MS = 220; // reduced motion: names fade out, move, and fade back in
const TICK = 16; // px between ruler ticks; every fifth one is longer

const CSS = `
.srl{--srl-fg:var(--foreground,var(--fg,CanvasText));--srl-bg:var(--background,var(--bg,Canvas));position:relative;container:srl/inline-size;background:var(--srl-bg);color:var(--srl-fg)}
.srl[data-own]{height:var(--srl-h);overflow-y:auto;overscroll-behavior:contain;scrollbar-width:none}
.srl[data-own]::-webkit-scrollbar{display:none}
.srl[data-own]:focus-visible{outline:2px solid color-mix(in srgb,var(--srl-fg) 45%,transparent);outline-offset:-2px}
.srl-o{--srl-s:11px;--srl-b:24px;--srl-g:40px;--srl-p:14px;position:sticky;top:0;z-index:2;height:var(--srl-v,var(--srl-h));margin-bottom:calc(-1 * var(--srl-v,var(--srl-h)));overflow:hidden;pointer-events:none;user-select:none;-webkit-user-select:none;opacity:0;transition:opacity .5s ${GROW_EASE}}
.srl-o[data-ready]{opacity:1}
.srl-c{--srl-g:40px;position:relative;padding-right:var(--srl-g)}
@container srl (min-width:560px){.srl-o,.srl-c{--srl-s:13px;--srl-b:38px;--srl-g:52px;--srl-p:20px}}
@container srl (min-width:960px){.srl-o,.srl-c{--srl-s:14px;--srl-b:48px;--srl-g:56px;--srl-p:28px}}
.srl-f,.srl-m{position:absolute;left:0;top:0;font-size:var(--srl-b);line-height:1;font-weight:600;letter-spacing:.02em;text-transform:uppercase;white-space:pre}
.srl-f{transform-origin:50% 50%;will-change:transform,opacity;opacity:0;color:var(--srl-fg)}
.srl-m{visibility:hidden;display:flex}
.srl-hit{position:absolute;left:0;top:0;margin:0;padding:0;border:0;background:none;cursor:pointer;pointer-events:auto;visibility:hidden;-webkit-tap-highlight-color:transparent}
.srl-hit[data-on]{visibility:visible}
.srl-band{position:absolute;left:0;right:var(--srl-g);background:var(--srl-bg)}
.srl-band[data-at=top]{top:0;border-bottom:1px solid color-mix(in srgb,var(--srl-fg) 8%,transparent)}
.srl-band[data-at=bottom]{bottom:0;border-top:1px solid color-mix(in srgb,var(--srl-fg) 8%,transparent);will-change:transform}
.srl-mark{position:absolute;right:0;top:0;width:var(--srl-g);height:1px;background:var(--srl-fg);will-change:transform}
.srl-mark span{position:absolute;right:4px;top:5px;font:600 9px/1 ui-monospace,SFMono-Regular,Menlo,monospace;letter-spacing:.04em;color:var(--srl-fg);font-variant-numeric:tabular-nums}
.srl-s{position:relative}
.srl-s:last-child{min-height:var(--srl-v,var(--srl-h))}
.srl-r{position:absolute;top:0;bottom:0;right:0;width:var(--srl-g);border-left:1px solid color-mix(in srgb,var(--srl-fg) 10%,transparent);pointer-events:none;user-select:none;-webkit-user-select:none;
background:repeating-linear-gradient(to bottom,color-mix(in srgb,var(--srl-fg) 18%,transparent) 0 1px,transparent 1px ${TICK}px) right top/6px 100% no-repeat,
repeating-linear-gradient(to bottom,color-mix(in srgb,var(--srl-fg) 32%,transparent) 0 1px,transparent 1px ${TICK * 5}px) right top/11px 100% no-repeat}
.srl-r i{position:absolute;right:0;width:calc(var(--srl-g) * .5);height:1px;background:color-mix(in srgb,var(--srl-fg) 55%,transparent)}
.srl-r b{position:absolute;right:calc(var(--srl-g) * .5 + 4px);font:600 9px/1 ui-monospace,SFMono-Regular,Menlo,monospace;color:var(--srl-fg);transform:translateY(-50%);transition:opacity .2s}
.srl-r b[data-hide]{opacity:0}
.srl-sr{position:absolute;width:1px;height:1px;padding:0;margin:-1px;overflow:hidden;clip:rect(0,0,0,0);white-space:nowrap;border:0}
`;

type Letter = {
  s: number; // section
  i: number; // place in the word
  el: HTMLSpanElement;
  w: number; // width at the big size
  off: number; // left edge in the word at the big size
};

type Spot = { key: string; rank: number; k: number; y: number; a: number }; // where a whole name sits

const cssLength = (h: number | string) => (typeof h === "number" ? `${h}px` : h);
const two = (n: number) => String(n).padStart(2, "0");

export function SectionRail({
  sections,
  height,
  keep = 2,
  ruler = true,
  "aria-label": ariaLabel = "Sections",
  className,
  style,
}: SectionRailProps) {
  const own = height !== undefined;
  const rootRef = useRef<HTMLDivElement>(null);
  const overlayRef = useRef<HTMLDivElement>(null);
  const contentRef = useRef<HTMLDivElement>(null);
  const markRef = useRef<HTMLDivElement>(null);
  const labelRef = useRef<HTMLSpanElement>(null);
  const topBand = useRef<HTMLDivElement>(null);
  const bottomBand = useRef<HTMLDivElement>(null);
  const [starts, setStarts] = useState<number[]>([]);

  const words = useMemo(() => sections.map((s) => Array.from(s.title)), [sections]);
  const sig = words.map((w) => w.join("")).join("\u0000");

  useEffect(() => {
    const root = rootRef.current;
    const overlay = overlayRef.current;
    const content = contentRef.current;
    if (!root || !overlay || !content) return;

    const reduce = matchMedia("(prefers-reduced-motion: reduce)");
    const canHover = matchMedia("(hover: hover) and (pointer: fine)");
    const secs = Array.from(content.querySelectorAll<HTMLElement>(":scope > .srl-s"));
    const hits = Array.from(overlay.querySelectorAll<HTMLButtonElement>(".srl-hit"));
    const nums = () => content.querySelectorAll<HTMLElement>(".srl-r b");
    const N = secs.length;
    const atTop = new Array<boolean>(N).fill(false);
    const tops = new Array<number>(N).fill(0);
    const placed: (Spot | null)[] = new Array(N).fill(null); // where each name was last sent
    const timers: number[] = [];

    const bySection: Letter[][] = secs.map(() => []);
    overlay.querySelectorAll<HTMLSpanElement>(".srl-f").forEach((el) => {
      const s = Number(el.dataset.s);
      bySection[s]?.push({ s, i: Number(el.dataset.i), el, w: 0, off: 0 });
    });

    // Sizes come from CSS (they change with the width), read once per layout.
    let B = 24; // big size
    let S = 11; // small size
    let G = 40; // rail width
    let P = 14; // gap to the edges
    let W = 0;
    let H = 0;
    let wordW: number[] = [];

    function measure() {
      const cs = getComputedStyle(overlay!);
      B = parseFloat(cs.getPropertyValue("--srl-b")) || B;
      S = parseFloat(cs.getPropertyValue("--srl-s")) || S;
      G = parseFloat(cs.getPropertyValue("--srl-g")) || G;
      P = parseFloat(cs.getPropertyValue("--srl-p")) || P;
      // An own scroll box can be sized in % or any unit: the view is its measured height.
      if (own) root!.style.setProperty("--srl-v", `${root!.clientHeight}px`);
      W = overlay!.clientWidth;
      H = overlay!.clientHeight;
      wordW = [];
      overlay!.querySelectorAll<HTMLElement>(".srl-m").forEach((row, s) => {
        const left = row.getBoundingClientRect().left;
        let right = left;
        Array.from(row.children).forEach((span, i) => {
          const r = span.getBoundingClientRect();
          const L = bySection[s]?.[i];
          if (L) {
            L.w = r.width;
            L.off = r.left - left;
          }
          right = r.right;
        });
        wordW[s] = right - left;
      });
      // Calm, solid bands behind the names, so the page's own text never runs under them.
      const lineS = S * 1.35;
      if (topBand.current) topBand.current.style.height = `${Math.round(P + keep * lineS + B * 1.15 + P * 0.8)}px`;
      if (bottomBand.current) bottomBand.current.style.height = `${Math.round(P * 0.8 + N * lineS + P)}px`;
      const next = secs.map((el) => el.offsetTop);
      setStarts((old) => (old.length === next.length && old.every((v, i) => v === next[i]) ? old : next));
    }

    let active = -1;
    let hovered = -1;

    // Where a whole name belongs right now: the list at the bottom, the big title, an earlier title, or gone.
    function spot(s: number): Spot {
      const lineS = S * 1.35;
      const room = W - G - P * 1.6;
      const fit = (k: number) => Math.min(k, room / Math.max(1, wordW[s] || 0));
      const shown = Math.max(0, Math.min(keep, active));
      if (!atTop[s]) return { key: "q", rank: 0, k: fit(S / B), y: H - P - (N - 1 - s) * lineS - lineS / 2, a: TONE };
      if (s === active) return { key: `a${shown}`, rank: 1, k: fit(1), y: P + shown * lineS + (B * 1.15) / 2, a: 1 };
      const back = active - s; // 1 = just before the current one
      const gone = back > keep;
      return { key: gone ? "g" : `p${back}:${shown}`, rank: 1 + back, k: fit(S / B), y: P + (shown - back) * lineS + lineS / 2, a: gone ? 0 : TONE };
    }

    function send(s: number, to: Spot, how: "snap" | "forward" | "back" | "settle" | "fade") {
      const right = W - G - P * 0.6;
      const ww = wordW[s] || 0;
      const a = to.a > 0 && to.a < 1 && s === hovered ? 1 : to.a;
      bySection[s].forEach((L) => {
        const x = right - ww * to.k + (L.off + L.w / 2) * to.k;
        const transform = `translate3d(${(x - L.w / 2).toFixed(2)}px,${(to.y - B / 2).toFixed(2)}px,0) scale(${to.k.toFixed(4)})`;
        let t = "none";
        if (how === "forward") t = `transform ${GROW_MS}ms ${GROW_EASE} ${L.i * STAGGER_MS}ms,opacity ${GROW_MS}ms ${GROW_EASE} ${L.i * STAGGER_MS}ms`;
        if (how === "settle") t = `transform ${SETTLE_MS}ms ${GROW_EASE},opacity ${SETTLE_MS}ms ${GROW_EASE}`;
        if (how === "back") t = `transform ${BACK_MS}ms ${BACK_EASE} ${L.i * BACK_STAGGER_MS}ms,opacity ${BACK_MS}ms ${BACK_EASE} ${L.i * BACK_STAGGER_MS}ms`;
        if (how === "fade") {
          // Reduced motion: fade out where it is, jump, fade back in. No movement on screen.
          L.el.style.transition = `opacity ${FADE_MS / 2}ms linear`;
          L.el.style.opacity = "0";
          timers.push(
            window.setTimeout(() => {
              L.el.style.transition = "none";
              L.el.style.transform = transform;
              void L.el.offsetWidth;
              L.el.style.transition = `opacity ${FADE_MS / 2}ms linear`;
              L.el.style.opacity = String(a);
            }, FADE_MS / 2),
          );
          return;
        }
        L.el.style.transition = t;
        L.el.style.transform = transform;
        L.el.style.opacity = String(a);
      });
    }

    // Light a gray name (or let it go) without moving it.
    function light(s: number, on: boolean) {
      const to = placed[s];
      if (!to || to.a <= 0 || to.a >= 1) return;
      const ms = on ? LIT_IN_MS : LIT_OUT_MS;
      bySection[s].forEach((L) => {
        const keepMove = L.el.style.transition.includes("transform") ? L.el.style.transition.split(",opacity")[0] + "," : "";
        L.el.style.transition = `${keepMove}opacity ${ms}ms ease`;
        L.el.style.opacity = String(on ? 1 : to.a);
      });
    }

    function placeHits() {
      const right = W - G - P * 0.6;
      hits.forEach((hit, s) => {
        const to = placed[s];
        const on = !!to && to.a > 0;
        hit.toggleAttribute("data-on", on);
        if (!on) return;
        const w = (wordW[s] || 0) * to.k;
        const h = Math.max(B * to.k * 1.2, 20);
        hit.style.width = `${w + 8}px`;
        hit.style.height = `${h}px`;
        hit.style.transform = `translate(${(right - w - 4).toFixed(1)}px,${(to.y - h / 2).toFixed(1)}px)`;
      });
    }

    let raf = 0;
    let first = true;

    function update(relayout: boolean) {
      raf = 0;
      const o = overlay!.getBoundingClientRect();
      for (let s = 0; s < N; s++) {
        const top = (tops[s] = secs[s].getBoundingClientRect().top - o.top);
        atTop[s] = top <= TOP_AT + (atTop[s] ? GIVE : 0);
      }
      active = -1;
      for (let s = 0; s < N; s++) if (atTop[s]) active = s;

      let moved = false;
      for (let s = 0; s < N; s++) {
        const to = spot(s);
        const was = placed[s];
        // First paint, or a new size with the name still in the same place: put it there at once.
        if (first || !was || (relayout && was.key === to.key)) {
          send(s, to, "snap");
          placed[s] = to;
          moved = true;
          continue;
        }
        if (was.key === to.key) continue;
        const how = reduce.matches ? "fade" : to.rank > was.rank ? (was.rank === 0 ? "forward" : "settle") : "back";
        send(s, to, how);
        placed[s] = to;
        moved = true;
      }
      if (moved) {
        placeHits();
        // The bottom band holds only the names still waiting, and eases down as they leave.
        const waiting = atTop.filter((t) => !t).length;
        const band = bottomBand.current;
        if (band) {
          const lineS = S * 1.35;
          const gone = waiting ? (N - waiting) * lineS : N * lineS + P * 2 + 2;
          const grow = waiting > (band.dataset.n ? Number(band.dataset.n) : waiting);
          band.style.transition = first || relayout || reduce.matches ? "none" : grow ? `transform ${BACK_MS}ms ${BACK_EASE}` : `transform ${SETTLE_MS}ms ${GROW_EASE}`;
          band.style.transform = `translateY(${gone.toFixed(1)}px)`;
          band.dataset.n = String(waiting);
        }
      }

      if (markRef.current) {
        let pr = 0;
        if (own) {
          const max = root!.scrollHeight - root!.clientHeight;
          pr = max > 0 ? root!.scrollTop / max : 0;
        } else {
          const r = root!.getBoundingClientRect();
          const max = r.height - innerHeight;
          pr = max > 0 ? Math.min(1, Math.max(0, -r.top / max)) : 0;
        }
        const y = P + pr * Math.max(0, H - 2 * P - 16);
        markRef.current.style.transform = `translateY(${y.toFixed(1)}px)`;
        if (labelRef.current) labelRef.current.textContent = N ? `${two(Math.max(0, active) + 1)}/${two(N)}` : "00/00";
        // A section's number steps aside while the reading passes over it, so the two never overlap.
        nums().forEach((b, s) => b.toggleAttribute("data-hide", Math.abs(tops[s] - (y + 9)) < 16));
      }

      if (first) {
        first = false;
        overlay!.setAttribute("data-ready", "");
      }
    }

    const kick = () => {
      if (!raf) raf = requestAnimationFrame(() => update(false));
    };
    const relayout = () => {
      measure();
      cancelAnimationFrame(raf);
      update(true);
    };

    // A click on a name glides the page to that section: a calm, eased glide (the browser's own
    // smooth scroll is quick and abrupt). A wheel, touch or key from the visitor stops it at once.
    let glide = 0;
    const stopGlide = () => {
      cancelAnimationFrame(glide);
      glide = 0;
    };
    const jump = (s: number) => {
      stopGlide();
      const from = own ? root.scrollTop : scrollY;
      const to = own ? content.offsetTop + secs[s].offsetTop : scrollY + secs[s].getBoundingClientRect().top;
      const go = (y: number) => (own ? (root.scrollTop = y) : window.scrollTo(0, y));
      if (reduce.matches || Math.abs(to - from) < 2) return void go(to);
      const dur = Math.min(GLIDE_MAX, Math.max(GLIDE_MIN, Math.abs(to - from) * GLIDE_PER_PX));
      const t0 = performance.now();
      const ease = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2);
      const step = (now: number) => {
        const t = Math.min(1, (now - t0) / dur);
        go(from + (to - from) * ease(t));
        glide = t < 1 ? requestAnimationFrame(step) : 0;
      };
      glide = requestAnimationFrame(step);
    };
    const userScroll: (keyof HTMLElementEventMap)[] = ["wheel", "touchstart", "keydown", "pointerdown"];
    const glideTarget: HTMLElement | Window = own ? root : window;
    userScroll.forEach((e) => glideTarget.addEventListener(e, stopGlide, { passive: true }));
    const offs = hits.map((hit, s) => {
      const click = (e: MouseEvent) => {
        e.stopPropagation();
        jump(s);
      };
      const enter = () => {
        if (!canHover.matches) return;
        hovered = s;
        light(s, true);
      };
      const leave = () => {
        if (hovered === s) hovered = -1;
        light(s, false);
      };
      hit.addEventListener("click", click);
      hit.addEventListener("pointerenter", enter);
      hit.addEventListener("pointerleave", leave);
      return () => {
        hit.removeEventListener("click", click);
        hit.removeEventListener("pointerenter", enter);
        hit.removeEventListener("pointerleave", leave);
      };
    });

    measure();
    update(true);
    const scroller: HTMLElement | Window = own ? root : window;
    scroller.addEventListener("scroll", kick, { passive: true });
    const ro = new ResizeObserver(relayout);
    ro.observe(root);
    ro.observe(content);
    let alive = true;
    document.fonts?.ready.then(() => {
      if (alive) relayout();
    });

    return () => {
      alive = false;
      cancelAnimationFrame(raf);
      stopGlide();
      userScroll.forEach((e) => glideTarget.removeEventListener(e, stopGlide));
      timers.forEach(clearTimeout);
      offs.forEach((off) => off());
      scroller.removeEventListener("scroll", kick);
      ro.disconnect();
    };
    // `words` follows `sig`; the rest are settings that rebuild the scene
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [sig, keep, own]);

  const vars = { "--srl-h": own ? cssLength(height!) : "100dvh" } as CSSProperties;

  return (
    <div
      ref={rootRef}
      className={["srl", className].filter(Boolean).join(" ")}
      data-own={own ? "" : undefined}
      role={own ? "region" : undefined}
      aria-label={own ? ariaLabel : undefined}
      tabIndex={own ? 0 : undefined}
      style={{ ...vars, ...style }}
    >
      <style href="impeccable-section-rail" precedence="default">
        {CSS}
      </style>

      <div ref={overlayRef} className="srl-o" aria-hidden="true">
        <div ref={topBand} className="srl-band" data-at="top" />
        <div ref={bottomBand} className="srl-band" data-at="bottom" />
        {words.map((w, s) => (
          <span key={`m${s}`} className="srl-m">
            {w.map((ch, i) => (
              <span key={i}>{ch}</span>
            ))}
          </span>
        ))}
        {words.map((w, s) =>
          w.map((ch, i) => (
            <span key={`${s}-${i}`} className="srl-f" data-s={s} data-i={i}>
              {ch}
            </span>
          )),
        )}
        {sections.map((_, s) => (
          <button key={`h${s}`} type="button" className="srl-hit" tabIndex={-1} aria-hidden="true" />
        ))}
        {ruler && (
          <div ref={markRef} className="srl-mark">
            <span ref={labelRef}>
              {sections.length ? "01" : "00"}/{two(sections.length)}
            </span>
          </div>
        )}
      </div>

      <div ref={contentRef} className="srl-c">
        {ruler && (
          <div className="srl-r" aria-hidden="true">
            {starts.map((top, s) => (
              <span key={s} style={{ display: "contents" }}>
                <i style={{ top }} />
                <b style={{ top }}>{two(s + 1)}</b>
              </span>
            ))}
          </div>
        )}
        {sections.map((sec, s) => (
          <section key={s} id={sec.id} className="srl-s">
            <h2 className="srl-sr">{sec.title}</h2>
            {sec.content}
          </section>
        ))}
      </div>
    </div>
  );
}
