"use client";

import { useEffect } from "react";

/**
 * The CTA click sound (vrajsensei): the same "tock" that Browse components always had,
 * now shared by the site's important call-to-action buttons only, never by every button.
 *
 * Which buttons: any element with the `data-cta-sound` attribute. Today that is
 * Browse components (home + 404), Star on GitHub (home), the GitHub tab and the
 * Talk to Vraj button (docs header), Go home (404) and the Download buttons on the
 * UI tongue and Health check pages. Utility buttons (tabs, copy, menus, close),
 * demo buttons and plain clicks stay silent. To give a new main CTA the sound, add
 * `data-cta-sound` to it; nothing else.
 *
 * The sound is made right in the browser with the Web Audio API: a crisp tap on top of a
 * quick falling "tock". No sound file, so nothing is downloaded with the page and the
 * very first click already has sound.
 *
 * - Every click plays its own copy, so fast repeat clicks never cut each other off.
 * - Mouse: plays on press, so the sound lands with the finger.
 * - Touch and keyboard (Enter): plays on the tap or key itself, because
 *   phones only allow sound from a finished tap.
 * - Safari (and some others) don't count the press itself as permission to make sound, only
 *   the finished click. So if the sound couldn't start on the press, the click plays it.
 *   It never plays twice: once the sound is allowed, the press alone plays it.
 * - If the browser blocks sound, the button just works silently.
 * - Staying on the site for a long time is fine: when the browser puts the sound to sleep,
 *   the next click wakes it or swaps in a fresh one, so the click is never late or lost.
 *
 * Keep this sound on Browse components. It is part of the site (vrajsensei); never drop it
 * when changing that button, its link or the Button component.
 */
const LOUDNESS = 1; // 0 to 1. At 1 the click peaks just under full volume (no crackle).

let ctx: AudioContext | null = null;
let noise: AudioBuffer | null = null;

type Ctor = typeof AudioContext;

function getContext() {
  if (ctx && ctx.state !== "closed") return ctx;
  const AC = window.AudioContext ?? (window as unknown as { webkitAudioContext?: Ctor }).webkitAudioContext;
  if (!AC) return null;
  ctx = new AC();
  // 12 ms of white noise for the crisp tap at the start of the click.
  noise = ctx.createBuffer(1, Math.ceil(ctx.sampleRate * 0.012), ctx.sampleRate);
  const data = noise.getChannelData(0);
  for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
  clock = { audio: ctx.currentTime, wall: performance.now() };
  return ctx;
}

/**
 * Why the sound used to get late and then stop (fixed 2026-11-29):
 * browsers put a page's sound system to sleep after it has been quiet for a while (Safari,
 * the Mac going to sleep, headphones plugged in, another app taking the sound). The old
 * code then asked it to wake up and waited for a "yes" before every sound. A late yes made
 * the click late, and a yes that never came left it waiting forever, so every later click
 * stayed silent until a reload.
 *
 * Now: a sleeping or stuck sound system is never waited on. A real click (which every
 * browser accepts as permission for sound) wakes it, or swaps it for a fresh one, and the
 * sound is scheduled at once. A press only plays if the sound can start right away, so it is
 * never late. Hovering or focusing a CTA wakes the sound system early, so the click itself
 * never waits.
 */
const LATE_MS = 150; // a click sound later than this after the press feels broken: skip it

/** Last time we saw the sound clock, to catch one that says "running" but has stopped. */
let clock = { audio: 0, wall: 0 };

/** True when the sound system is running and its clock still moves, so a sound plays now. */
function awake(ac: AudioContext) {
  if (ac.state !== "running") return false;
  const wall = performance.now();
  const moved = ac.currentTime !== clock.audio || wall - clock.wall < 100;
  clock = { audio: ac.currentTime, wall };
  return moved;
}

/** When we asked the current sound system to wake and it hasn't yet (0 = not waiting). */
let askedAt = 0;

function ask(ac: AudioContext) {
  if (!askedAt) askedAt = performance.now();
  ac.resume()
    .then(() => {
      if (ctx === ac) askedAt = 0;
    })
    .catch(() => {});
}

/** Swap a sleeping or stuck sound system for a fresh one. Only from a real click. */
function fresh() {
  const old = ctx;
  ctx = null;
  askedAt = 0;
  old?.close().catch(() => {});
  const ac = getContext();
  if (ac) ask(ac);
  return ac;
}

/** Wake the sound system ahead of the click (hover or keyboard focus on a CTA). Plays nothing. */
function warm() {
  try {
    // Only after the visitor has interacted with the page; before that no browser allows sound.
    const ua = (navigator as Navigator & { userActivation?: { hasBeenActive: boolean } }).userActivation;
    if (ua && !ua.hasBeenActive) return;
    const ac = getContext();
    // A quiet ask: some browsers only say yes on a click, so this never marks the system as stuck.
    if (ac && ac.state === "suspended") ac.resume().catch(() => {});
  } catch {
    // No sound support: nothing to wake.
  }
}

/** One press or click on a CTA. `played` stops the press and the click both playing. */
type Gesture = { at: number; played: boolean };

function playClick(g: Gesture, isClick: boolean) {
  try {
    if (g.played) return;
    let ac = getContext();
    if (!ac) return;
    if (awake(ac)) {
      g.played = true;
      return tock(ac);
    }
    if (isClick) {
      // A real click always allows sound. A plain "suspended" system wakes on it; one that
      // is asleep for another reason, stuck, or already ignored a wake-up is replaced.
      const stuck = askedAt > 0 && performance.now() - askedAt > LATE_MS;
      if (ac.state === "suspended" && !stuck) ask(ac);
      else ac = fresh();
      if (!ac) return;
      g.played = true;
      return tock(ac); // scheduled now: it sounds the moment the system is up
    }
    // A press (mouse down): browsers like Safari don't count it as permission. Ask, play only
    // if the yes comes quickly, and otherwise leave it to the click.
    if (ac.state !== "suspended") return;
    ask(ac);
    ac.resume()
      .then(() => {
        if (!g.played && ctx === ac && performance.now() - g.at < LATE_MS) {
          g.played = true;
          tock(ac);
        }
      })
      .catch(() => {});
  } catch {
    // No sound support: the button still works.
  }
}

/** The click itself: a falling "tock" with a crisp tap on top. */
function tock(ac: AudioContext) {
  try {
    if (!noise) return;
    const t = ac.currentTime + 0.005;

    const out = ac.createGain();
    out.gain.value = LOUDNESS;
    out.connect(ac.destination);

    // Body: a quick falling tone, the "tock".
    const tone = ac.createOscillator();
    tone.type = "triangle";
    tone.frequency.setValueAtTime(1100, t);
    tone.frequency.exponentialRampToValueAtTime(380, t + 0.07);
    const toneGain = ac.createGain();
    toneGain.gain.setValueAtTime(0.0001, t);
    toneGain.gain.exponentialRampToValueAtTime(1, t + 0.003);
    toneGain.gain.exponentialRampToValueAtTime(0.0001, t + 0.14);
    tone.connect(toneGain).connect(out);
    tone.start(t);
    tone.stop(t + 0.15);
    tone.onended = () => out.disconnect();

    // Tap: a tiny burst of filtered noise, the crisp edge.
    const tap = ac.createBufferSource();
    tap.buffer = noise;
    const band = ac.createBiquadFilter();
    band.type = "bandpass";
    band.frequency.value = 3200;
    band.Q.value = 0.9;
    const tapGain = ac.createGain();
    tapGain.gain.setValueAtTime(1, t);
    tapGain.gain.exponentialRampToValueAtTime(0.0001, t + 0.012);
    tap.connect(band).connect(tapGain).connect(out);
    tap.start(t);
  } catch {
    // No sound support: the button still works.
  }
}

const CTA = "[data-cta-sound]";

const onCta = (e: Event) => !!(e.target as Element | null)?.closest?.(CTA);

/** Mounted once in app/layout.tsx. One listener on the document, nothing renders. */
export function CtaSound() {
  useEffect(() => {
    // The current press, so a mouse click doesn't play twice (once on press, once on click).
    let press: Gesture | null = null;
    let lastPointer = "";

    const onDown = (e: PointerEvent) => {
      lastPointer = e.pointerType;
      press = null;
      if (!e.isTrusted || e.pointerType !== "mouse" || e.button !== 0 || !onCta(e)) return;
      press = { at: performance.now(), played: false };
      playClick(press, false);
    };

    // Touch taps and Enter on the keyboard (detail 0) play here, and a mouse click
    // whose press couldn't play (Safari, or a sound system that was asleep).
    const onClick = (e: MouseEvent) => {
      if (!e.isTrusted || !onCta(e)) return;
      const fromPress = press && e.detail !== 0 && lastPointer === "mouse";
      const g = fromPress && press ? press : { at: performance.now(), played: false };
      press = null;
      playClick(g, true);
    };

    // Hover or keyboard focus on a CTA: wake the sound system so the click lands instantly.
    const onOver = (e: Event) => onCta(e) && warm();

    document.addEventListener("pointerdown", onDown, { capture: true, passive: true });
    document.addEventListener("click", onClick, { capture: true, passive: true });
    document.addEventListener("pointerover", onOver, { passive: true });
    document.addEventListener("focusin", onOver);
    return () => {
      document.removeEventListener("pointerdown", onDown, true);
      document.removeEventListener("click", onClick, true);
      document.removeEventListener("pointerover", onOver);
      document.removeEventListener("focusin", onOver);
    };
  }, []);
  return null;
}
