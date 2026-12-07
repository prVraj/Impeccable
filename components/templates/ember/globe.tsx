"use client";

/**
 * The hero globe: a big sphere of scattered light points rising from the bottom of the hero like a
 * planet's horizon, so only its top shows. Our own code, one 2D canvas, no packages.
 *
 * - Depth: front points are bright ember-300 and a little bigger, back points deep ember-800 at
 *   25%, blended in between, added together like light on black.
 * - Calm life: it turns once about every 90 seconds.
 * - Pointer (mouse only): the globe tilts toward the pointer on a heavy spring and follows late;
 *   points near the pointer grow and brighten like a lens (in 400ms, out 150ms).
 * - It can't be grabbed or dragged (user, 2026-12-07): it only follows the pointer's direction.
 * - Agents: at most 3 thin ember arcs at a time between two front points, each one a transfer: the
 *   line draws from the first dot to the second (gentle start, soft landing), rests, then lets go of
 *   the first dot and gathers into the second, which glows as it takes it in and settles back.
 *   Nothing just fades away (user, 2026-12-07).
 * - Entrance: points start gathered at the centre and spread out to their places, then the turn
 *   speeds up from nothing.
 * - Reduced motion: a still sphere. Off screen or in a hidden tab, nothing runs.
 */

import { useEffect, useRef, type RefObject } from "react";

/* ---------- tuning ---------- */

const COUNT = 2400; // points on the sphere
const SIZE_MIN = 0.6; // px, smallest point
const SIZE_MAX = 1.8; // px, biggest point
const JITTER = 0.012; // how far a point may sit off its exact place on the sphere
const TURN_MS = 90000; // one full turn of the calm spin
const BASE_PITCH = -0.32; // rad: the top leans toward the viewer a little, so the cap reads as a dome
const TILT_YAW = (18 * Math.PI) / 180; // the most the pointer turns it left or right
const TILT_PITCH = (12 * Math.PI) / 180; // the most it tips up or down
const SPRING_K = 10; // the tilt spring: soft and heavy, so it follows late
const SPRING_C = 2 * Math.sqrt(SPRING_K); // critically damped: settles calmly, never wobbles
const LENS_R = 120; // px around the pointer that act like a lens
const LENS_GROW = 0.6; // lensed points are 1.6x
const LENS_IN_MS = 400;
const LENS_OUT_MS = 150;
const ENTER_MS = 1600; // points spreading out from the centre
const SPIN_UP_MS = 1200; // then the turn speeds up from 0
const ARCS = 3; // never more at once
const ARC_IN_MS = 500; // the arc's opacity comes up while it starts drawing
const ARC_DRAW_MS = 1800; // the head travels from the first dot to the second
const ARC_HOLD_MS = 600; // a short rest, the line joining both dots
const ARC_LEAVE_MS = 1300; // the tail lets go of the first dot and follows the head in
const ARC_LAND_MS = 500; // the second dot's glow settles back
const ARC_LIFE_MS = ARC_DRAW_MS + ARC_HOLD_MS + ARC_LEAVE_MS + ARC_LAND_MS;
const ARC_LIFT = 0.06; // how far an arc rises above the surface at its middle
const ARC_STEPS = 28;
const BUCKETS = 16; // depth shades, each a ready-made soft dot

/** The entrance curve, the page's --lp-ease-in (cubic-bezier(0.16, 1, 0.3, 1)). */
function bezier(x1: number, y1: number, x2: number, y2: number) {
  const ax = 3 * x1 - 3 * x2 + 1, bx = 3 * x2 - 6 * x1, cx = 3 * x1;
  const ay = 3 * y1 - 3 * y2 + 1, by = 3 * y2 - 6 * y1, cy = 3 * y1;
  return (x: number) => {
    if (x <= 0) return 0;
    if (x >= 1) return 1;
    let t = x;
    for (let i = 0; i < 8; i++) {
      const dx = ((ax * t + bx) * t + cx) * t - x;
      const d = (3 * ax * t + 2 * bx) * t + cx;
      if (Math.abs(dx) < 1e-5 || !d) break;
      t -= dx / d;
    }
    return ((ay * t + by) * t + cy) * t;
  };
}
const easeIn = bezier(0.16, 1, 0.3, 1);
/** The arcs: a gentle start and a soft landing, for drawing and fading alike. */
const easeSoft = bezier(0.4, 0, 0.2, 1);
const easeFade = bezier(0.45, 0, 0.55, 1);

function rgbOf(host: Element, cssVar: string, fallback: [number, number, number]): [number, number, number] {
  const probe = document.createElement("span");
  probe.style.color = `var(${cssVar})`;
  probe.style.display = "none";
  host.appendChild(probe);
  const m = getComputedStyle(probe).color.match(/[\d.]+/g);
  probe.remove();
  return m && m.length >= 3 ? [+m[0], +m[1], +m[2]] : fallback;
}

type Arc = { pts: Float32Array; t0: number };

export function Globe({ host, start = 600 }: { host: RefObject<HTMLElement | null>; start?: number }) {
  const wrap = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const box = wrap.current;
    const cv = canvas.current;
    const hero = host.current;
    const ctx = cv?.getContext("2d");
    if (!box || !cv || !ctx || !hero) return;

    /* ---------- the points: a Fibonacci sphere with a little jitter ---------- */
    const P = new Float32Array(COUNT * 3);
    const S = new Float32Array(COUNT); // size
    const L = new Float32Array(COUNT); // lens, 0 to 1
    const golden = Math.PI * (3 - Math.sqrt(5));
    let seed = 20261205;
    const rand = () => ((seed = (seed * 1664525 + 1013904223) >>> 0) / 4294967296);
    for (let i = 0; i < COUNT; i++) {
      const y = 1 - (i / (COUNT - 1)) * 2;
      const r = Math.sqrt(1 - y * y);
      const t = golden * i;
      let x = Math.cos(t) * r + (rand() - 0.5) * JITTER * 2;
      let yy = y + (rand() - 0.5) * JITTER * 2;
      let z = Math.sin(t) * r + (rand() - 0.5) * JITTER * 2;
      const n = Math.hypot(x, yy, z) || 1;
      x /= n;
      yy /= n;
      z /= n;
      P[i * 3] = x;
      P[i * 3 + 1] = yy;
      P[i * 3 + 2] = z;
      S[i] = SIZE_MIN + Math.pow(rand(), 1.6) * (SIZE_MAX - SIZE_MIN);
    }

    /* ---------- colors: soft dots, one per depth shade ---------- */
    const back = rgbOf(box, "--lp-ember-800", [128, 36, 15]);
    const front = rgbOf(box, "--lp-ember-300", [255, 158, 133]);
    const arcRgb = rgbOf(box, "--lp-ember-500", [245, 83, 46]);
    const hot = rgbOf(box, "--lp-ember-200", [255, 195, 179]);
    const sprites: HTMLCanvasElement[] = [];
    for (let b = 0; b < BUCKETS; b++) {
      const t = b / (BUCKETS - 1);
      const c = back.map((v, k) => Math.round(v + (front[k] - v) * t));
      const sp = document.createElement("canvas");
      sp.width = sp.height = 16;
      const g = sp.getContext("2d")!;
      const grad = g.createRadialGradient(8, 8, 0, 8, 8, 8);
      grad.addColorStop(0, `rgba(${c[0]},${c[1]},${c[2]},1)`);
      grad.addColorStop(0.5, `rgba(${c[0]},${c[1]},${c[2]},0.9)`);
      grad.addColorStop(1, `rgba(${c[0]},${c[1]},${c[2]},0)`);
      g.fillStyle = grad;
      g.fillRect(0, 0, 16, 16);
      sprites.push(sp);
    }

    /* ---------- size ---------- */
    let W = 0, H = 0, D = 0, R = 0, CX = 0, CY = 0, dpr = 1;
    const fit = () => {
      const vw = window.innerWidth;
      D = Math.min(1100, vw * (vw < 640 ? 1.5 : 1.2));
      R = D / 2;
      W = box.clientWidth;
      H = Math.round(D * 0.5);
      box.style.height = `${H}px`;
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      cv.width = Math.round(W * dpr);
      cv.height = Math.round(H * dpr);
      cv.style.width = `${W}px`;
      cv.style.height = `${H}px`;
      CX = W / 2;
      CY = H + D * 0.2; // the centre sits below the hero's bottom edge, so only the top shows, under the buttons
    };

    /* ---------- state ---------- */
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)");
    let still = reduce.matches;
    let born = -1; // when the entrance began
    let yaw = 0; // the calm turn
    let tiltYaw = 0, tiltYawV = 0, tiltPitch = 0, tiltPitchV = 0;
    let aimYaw = 0, aimPitch = 0;
    let px = -1e4, py = -1e4; // pointer in canvas px (far away when none)
    const arcs: Arc[] = [];
    let nextArc = 0;
    let last = 0;
    let raf = 0;
    let seen = true;
    let visible = !document.hidden;

    // Reused every frame: no new objects in the loop.
    const scr = new Float32Array(COUNT * 3); // screen x, y, depth

    const project = (x: number, y: number, z: number, cy: number, sy: number, cp: number, sp: number, out: Float32Array, o: number, scale: number) => {
      const x1 = x * cy + z * sy;
      const z1 = -x * sy + z * cy;
      const y2 = y * cp - z1 * sp;
      const z2 = y * sp + z1 * cp;
      out[o] = CX + x1 * R * scale;
      out[o + 1] = CY - y2 * R * scale;
      out[o + 2] = z2;
    };

    const arcPt = new Float32Array(3);
    const spawnArc = (now: number) => {
      // Two front points, not too close and not too far apart: an agent passing a prompt.
      for (let tries = 0; tries < 40; tries++) {
        const a = (rand() * COUNT) | 0;
        if (scr[a * 3 + 2] < 0.35 || scr[a * 3 + 1] < 0 || scr[a * 3 + 1] > H) continue;
        for (let k = 0; k < 30; k++) {
          const b = (rand() * COUNT) | 0;
          if (scr[b * 3 + 2] < 0.35 || scr[b * 3 + 1] < 0 || scr[b * 3 + 1] > H) continue;
          const dot = P[a * 3] * P[b * 3] + P[a * 3 + 1] * P[b * 3 + 1] + P[a * 3 + 2] * P[b * 3 + 2];
          const ang = Math.acos(Math.max(-1, Math.min(1, dot)));
          if (ang < 0.22 || ang > 0.6) continue;
          const pts = new Float32Array((ARC_STEPS + 1) * 3);
          const s = Math.sin(ang);
          for (let i = 0; i <= ARC_STEPS; i++) {
            const t = i / ARC_STEPS;
            const wa = Math.sin((1 - t) * ang) / s;
            const wb = Math.sin(t * ang) / s;
            const lift = 1 + ARC_LIFT * Math.sin(Math.PI * t);
            for (let c = 0; c < 3; c++) pts[i * 3 + c] = (P[a * 3 + c] * wa + P[b * 3 + c] * wb) * lift;
          }
          arcs.push({ pts, t0: now });
          return;
        }
      }
    };

    const draw = (now: number) => {
      const dt = Math.min(64, last ? now - last : 16);
      last = now;
      const age = born < 0 ? -1 : now - born;
      const spread = still ? 1 : age < 0 ? 0 : easeIn(Math.min(1, age / ENTER_MS));
      const spinUp = still ? 0 : age < ENTER_MS ? 0 : easeIn(Math.min(1, (age - ENTER_MS) / SPIN_UP_MS));

      if (!still) {
        // Calm turn.
        yaw += ((Math.PI * 2) / TURN_MS) * dt * spinUp;
        // Heavy spring toward the pointer's tilt.
        const s = dt / 1000;
        tiltYawV += (SPRING_K * (aimYaw - tiltYaw) - SPRING_C * tiltYawV) * s;
        tiltYaw += tiltYawV * s;
        tiltPitchV += (SPRING_K * (aimPitch - tiltPitch) - SPRING_C * tiltPitchV) * s;
        tiltPitch += tiltPitchV * s;
      }

      const Y = yaw + tiltYaw;
      const Pt = BASE_PITCH + tiltPitch;
      const cy = Math.cos(Y), sy = Math.sin(Y), cp = Math.cos(Pt), sp = Math.sin(Pt);

      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.clearRect(0, 0, cv.width, cv.height);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.globalCompositeOperation = "lighter";

      const lensIn = dt / LENS_IN_MS;
      const lensOut = dt / LENS_OUT_MS;
      const pointerOn = !still && px > -1e3;
      for (let i = 0; i < COUNT; i++) {
        const o = i * 3;
        project(P[o], P[o + 1], P[o + 2], cy, sy, cp, sp, scr, o, spread);
        const x = scr[o], y = scr[o + 1], z = scr[o + 2];
        // The lens: grows in, shrinks back faster.
        if (pointerOn) {
          const dx = x - px, dy = y - py;
          const near = dx * dx + dy * dy < LENS_R * LENS_R && z > -0.2 ? 1 : 0;
          L[i] = near ? Math.min(1, L[i] + lensIn) : Math.max(0, L[i] - lensOut);
        } else if (L[i] > 0) {
          L[i] = Math.max(0, L[i] - lensOut);
        }
        if (y < -4 || y > H + 4 || x < -4 || x > W + 4) continue;
        const t = (z + 1) / 2;
        const lens = L[i];
        const a = Math.min(1, 0.25 + 0.75 * Math.pow(t, 1.4) + lens * 0.35);
        if (a < 0.02) continue;
        const d = S[i] * (0.85 + 0.45 * t) * (1 + LENS_GROW * lens) * 2.4; // the dot is soft: draw it bigger than its core
        ctx.globalAlpha = a * spread;
        ctx.drawImage(sprites[Math.round(t * (BUCKETS - 1))], x - d / 2, y - d / 2, d, d);
      }

      // Agents passing prompts: thin ember arcs between front points.
      if (!still && spinUp > 0.5) {
        if (arcs.length < ARCS && now > nextArc) {
          spawnArc(now);
          nextArc = now + 900 + rand() * 1100;
        }
        // A point part way along an arc: u runs 0 (the first dot) to ARC_STEPS (the second).
        const along = (arc: Arc, u: number) => {
          const i = Math.min(ARC_STEPS - 1, Math.floor(u));
          const f = u - i;
          const p = i * 3;
          const o = p + 3;
          project(
            arc.pts[p] + (arc.pts[o] - arc.pts[p]) * f,
            arc.pts[p + 1] + (arc.pts[o + 1] - arc.pts[p + 1]) * f,
            arc.pts[p + 2] + (arc.pts[o + 2] - arc.pts[p + 2]) * f,
            cy, sy, cp, sp, arcPt, 0, 1,
          );
        };
        for (let k = arcs.length - 1; k >= 0; k--) {
          const arc = arcs[k];
          const t = now - arc.t0;
          if (t > ARC_LIFE_MS) {
            arcs.splice(k, 1);
            continue;
          }
          // The head travels from the first dot to the second; after a short rest the tail lets go of the
          // first dot and follows it in, so the whole line ends up gathered on the second dot.
          const head = easeSoft(Math.min(1, t / ARC_DRAW_MS)) * ARC_STEPS;
          const tLeave = t - ARC_DRAW_MS - ARC_HOLD_MS;
          const tail = tLeave > 0 ? easeSoft(Math.min(1, tLeave / ARC_LEAVE_MS)) * ARC_STEPS : 0;
          const appear = easeFade(Math.min(1, t / ARC_IN_MS));
          const tLand = tLeave - ARC_LEAVE_MS;
          if (head - tail > 0.02) {
            ctx.beginPath();
            along(arc, tail);
            ctx.moveTo(arcPt[0], arcPt[1]);
            for (let i = Math.floor(tail) + 1; i < head; i++) {
              along(arc, i);
              ctx.lineTo(arcPt[0], arcPt[1]);
            }
            along(arc, head);
            ctx.lineTo(arcPt[0], arcPt[1]);
            const depth = Math.max(0.25, Math.min(1, (arcPt[2] + 1) / 2 + 0.2));
            // as the line shrinks into the second dot it also thins out, so its end is never a pop
            const shrink = Math.min(1, (head - tail) / (ARC_STEPS * 0.25));
            ctx.lineCap = "round";
            ctx.strokeStyle = `rgb(${arcRgb[0]},${arcRgb[1]},${arcRgb[2]})`;
            ctx.globalAlpha = 0.14 * appear * depth * shrink;
            ctx.lineWidth = 3;
            ctx.stroke();
            ctx.globalAlpha = 0.85 * appear * depth * (0.35 + 0.65 * shrink);
            ctx.lineWidth = 1;
            ctx.stroke();
          }
          // A small hot head on the moving front while it travels.
          along(arc, head);
          const hx = arcPt[0], hy = arcPt[1];
          ctx.fillStyle = `rgb(${hot[0]},${hot[1]},${hot[2]})`;
          if (head < ARC_STEPS) {
            ctx.globalAlpha = 0.9 * appear;
            ctx.beginPath();
            ctx.arc(hx, hy, 1.4, 0, Math.PI * 2);
            ctx.fill();
          }
          // The second dot takes what arrived: it glows from the moment the head lands, brightest as the
          // tail comes in, then settles back into the globe.
          if (t > ARC_DRAW_MS * 0.85) {
            const rise = easeFade(Math.min(1, (t - ARC_DRAW_MS * 0.85) / 400));
            const settle = tLand > 0 ? 1 - easeFade(Math.min(1, tLand / ARC_LAND_MS)) : 1;
            const swell = tLeave > 0 ? 0.4 + 0.6 * easeFade(Math.min(1, tLeave / ARC_LEAVE_MS)) : 0.4;
            ctx.globalAlpha = 0.9 * rise * settle * swell;
            ctx.beginPath();
            ctx.arc(hx, hy, 1.2 + 1.2 * swell * settle, 0, Math.PI * 2);
            ctx.fill();
          }
        }
      }
      ctx.globalAlpha = 1;
      ctx.globalCompositeOperation = "source-over";
    };

    const loop = (now: number) => {
      raf = 0;
      draw(now);
      if (!still && seen && visible) raf = requestAnimationFrame(loop);
    };
    const wake = () => {
      last = 0;
      if (!raf) raf = requestAnimationFrame(loop);
    };
    const paintOnce = () => draw(performance.now());

    fit();
    if (still) paintOnce();
    const startTimer = window.setTimeout(() => {
      born = performance.now();
      if (still) paintOnce();
      else wake();
    }, still ? 0 : start);

    /* ---------- pointer: tilt and lens (mouse only, on the whole hero) ---------- */
    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== "mouse" || still) return;
      const r = cv.getBoundingClientRect();
      const scale = r.width / W || 1;
      px = (e.clientX - r.left) / scale;
      py = (e.clientY - r.top) / scale;
      const hr = hero.getBoundingClientRect();
      const nx = Math.max(-1, Math.min(1, ((e.clientX - hr.left) / hr.width) * 2 - 1));
      const ny = Math.max(-1, Math.min(1, ((e.clientY - hr.top) / hr.height) * 2 - 1));
      aimYaw = nx * TILT_YAW;
      aimPitch = ny * TILT_PITCH;
    };
    const onLeave = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      px = py = -1e4;
      aimYaw = aimPitch = 0;
    };

    hero.addEventListener("pointermove", onMove, { passive: true });
    hero.addEventListener("pointerleave", onLeave, { passive: true });

    /* ---------- only while it can be seen ---------- */
    const io = new IntersectionObserver(([e]) => {
      seen = e.isIntersecting;
      if (seen) wake();
    });
    io.observe(box);
    const onVis = () => {
      visible = !document.hidden;
      if (visible && seen) wake();
    };
    document.addEventListener("visibilitychange", onVis);
    const onReduce = () => {
      still = reduce.matches;
      if (still) {
        arcs.length = 0;
        L.fill(0);
        tiltYaw = tiltPitch = tiltYawV = tiltPitchV = 0;
        paintOnce();
      } else wake();
    };
    reduce.addEventListener("change", onReduce);
    const ro = new ResizeObserver(() => {
      fit();
      if (still || !raf) paintOnce();
    });
    ro.observe(box);

    return () => {
      window.clearTimeout(startTimer);
      cancelAnimationFrame(raf);
      io.disconnect();
      ro.disconnect();
      document.removeEventListener("visibilitychange", onVis);
      reduce.removeEventListener("change", onReduce);
      hero.removeEventListener("pointermove", onMove);
      hero.removeEventListener("pointerleave", onLeave);
    };
  }, [host, start]);

  return (
    <div ref={wrap} className="lp-globe" aria-hidden="true">
      <canvas ref={canvas} />
    </div>
  );
}
