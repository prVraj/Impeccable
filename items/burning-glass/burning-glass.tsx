"use client";

/**
 * Burning Glass, from Impeccable.
 *
 * A wall of frosted glass tiles with a fire burning slowly behind it. The fire
 * opens as a ring in the middle, stretches into a diagonal band, melts into a
 * slow liquid that spreads across the whole wall, then gathers back into the
 * ring: red at the edge of each flame, amber behind it, and a pale glow where
 * it has burnt through.
 *
 * The fire is one smooth liquid floating behind the wall. Every tile is thick
 * glass over it: it magnifies the liquid a little, bends it near its rim,
 * frosts it, reflects the liquid close by along its edge, and catches a soft
 * light on its top left corner. The thin gaps show the liquid as it is.
 *
 * It runs as one loop of 18 seconds (ring, band, liquid, back to the ring), so
 * it looks the same every time.
 *
 * It sits behind whatever you put inside it. It is never selectable, never
 * catches a click, and is hidden from screen readers. The fire only burns while
 * it is on screen and the tab is open; with reduced motion it is one still,
 * settled frame.
 *
 * No packages. One WebGL canvas. The fire is drawn small and soft first, then
 * the glass is drawn over it at full sharpness.
 */

import { useEffect, useRef, type HTMLAttributes, type ReactNode } from "react";

export type BurningGlassProps = HTMLAttributes<HTMLDivElement> & {
  /** Size of one glass tile, in px. */
  tile?: number;
  /** Space between the tiles, in px. The fire shows through it. */
  gap?: number;
  /** Corner radius of each tile, in px. */
  radius?: number;
  /** How fast the fire moves. 1 is the design; 0.5 is half as fast. */
  speed?: number;
  /** How much of the wall burns once the fire has spread, from 0 (a few flames) to 1 (almost all of it). */
  heat?: number;
  /** The fire's three colors: the edge of a flame, the flame, and the pale glow where it has burnt through. Any CSS colors. */
  colors?: [string, string, string];
  /** The first time it comes on screen, the ring opens from a point. Off: the ring is already open. */
  intro?: boolean;
  /** Your content. It sits above the glass and works as normal. */
  children?: ReactNode;
};

/* ---------- tuning (the design: keep as written) ---------- */

const FIRE_PX = 5; // px: the fire is drawn at one point every 5px, then smoothed
const LOOP = 18; // s: one full loop of the fire; it then starts again from the same ring, so it always looks the same
const RING = [0.16, 0.34]; // share of the loop: the ring holds, then stretches into a diagonal band
const SPREAD = [0.3, 0.52]; // the band melts into slow liquid that spreads out to every corner
const GATHER = [0.78, 1]; // the liquid gathers back into the ring, ready for the next loop
const IGNITE = 2.8; // s: the first time it comes on screen, the ring opens from a point, slow and calm
const ORBIT = 0.9; // how far the liquid drifts during one loop (it travels in a circle, so it comes back to where it began)
const LENS = 0.9; // each tile magnifies the liquid behind it only a little, so it reads as one liquid, not squares
const BEND = 0.38; // near its rim a tile bends in the liquid from just beyond it, like thick glass
const BEVEL = 0.34; // how far in from the rim the bend reaches, as a share of the tile
const FROST = 0.07; // frost blur inside a tile, as a share of the tile
const SHEEN = 0.38; // how much of the liquid nearby the rim of a tile reflects
const DARK_CORE = 0.45; // on a dark page the pale glow is drawn this strong, and turns deep orange, so it reads as embers, not white
const STILL_AT = 0.66; // the moment of the loop shown with reduced motion (the liquid, settled)
const MAX_PIXELS = 8_000_000; // canvas size budget; a very large box draws a little softer instead

const DEFAULT_COLORS: [string, string, string] = ["#f4210f", "#f7b52c", "#fde9e2"];

const CSS = `
:where(.ibg) { position: relative; isolation: isolate; }
.ibg-layer { position: absolute; inset: 0; z-index: -1; overflow: hidden; pointer-events: none; user-select: none; -webkit-user-select: none; -webkit-touch-callout: none; }
.ibg-layer canvas { position: absolute; left: 0; top: 0; width: 100%; height: 100%; display: block; pointer-events: none; }`;

/* ---------- the graphics card part ---------- */

const VERT = `attribute vec2 p; void main() { gl_Position = vec4(p, 0.0, 1.0); }`;

const HEAD = `
#ifdef GL_FRAGMENT_PRECISION_HIGH
precision highp float;
#else
precision mediump float;
#endif
`;

// Pass 1: the fire, drawn small. Every point stores its color, ready to be smoothed by the glass.
const FIRE = `${HEAD}
uniform vec2 uRes;    // fire texture size
uniform vec2 uBox;    // box size, px
uniform float uPitch; // tile + gap, px
uniform float uPhase; // where in the loop, 0 to 1
uniform float uOpen;  // 0 to 1: the ring opening the first time
uniform float uReach; // tiles from the middle to the farthest corner
uniform float uHeat;
uniform float uDark;  // 1 on a dark page: the burnt-through glow stays low, so text on top still reads
uniform vec3 uEdge;
uniform vec3 uFlame;
uniform vec3 uCore;

float hash(vec2 p) {
  vec3 q = fract(vec3(p.xyx) * 0.1031);
  q += dot(q, q.yzx + 33.33);
  return fract((q.x + q.y) * q.z);
}
float noise(vec2 p) {
  vec2 i = floor(p), f = fract(p);
  vec2 u = f * f * f * (f * (f * 6.0 - 15.0) + 10.0);
  return mix(mix(hash(i), hash(i + vec2(1.0, 0.0)), u.x), mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), u.x), u.y);
}
// Soft, rounded noise: three layers only, so the liquid stays smooth.
float fbm(vec2 p) {
  float s = 0.0, a = 0.55;
  mat2 r = mat2(0.8, -0.6, 0.6, 0.8);
  for (int k = 0; k < 3; k++) { s += a * noise(p); p = r * p * 1.9 + 17.1; a *= 0.45; }
  return s / 0.9;
}
float ease(float x) { return x * x * (3.0 - 2.0 * x); }

void main() {
  vec2 px = gl_FragCoord.xy / uRes * uBox;
  vec2 u = (px - uBox * 0.5) / uPitch; // in tiles, from the middle
  float ph = uPhase;
  float ang = ph * 6.2831853;
  vec2 orb = vec2(cos(ang), sin(ang)) * ${ORBIT.toFixed(2)}; // drifts in a circle: the loop ends where it began

  // The ring: wobbly, it opens the first time, then stretches along the diagonal and melts.
  float st = smoothstep(${RING[0].toFixed(2)}, ${RING[1].toFixed(2)}, ph) * (1.0 - smoothstep(0.56, 0.6, ph));
  vec2 d = vec2(u.x + u.y, u.y - u.x) * 0.7071;
  d.x /= 1.0 + 1.5 * st;
  d.y *= 1.0 + 1.1 * st;
  float wob = fbm(u * 0.5 + orb * 0.6) - 0.5;
  float ring = (0.3 + 2.1 * uOpen) - length(d) + wob * (0.9 + 1.4 * st);

  // The liquid: slow, folded, warped noise that only ever moves in a circle.
  vec2 q = u * 0.3;
  vec2 w = vec2(fbm(q + orb), fbm(q + vec2(5.2, 1.3) + vec2(orb.y, -orb.x)));
  float n = fbm(q + 1.1 * w + orb * 0.5);
  float liquid = (n - 0.56 + uHeat * 0.2) * 6.0;

  // The band melts into the liquid from the middle out, and the liquid gathers back into the ring at the end.
  float front = ease(clamp((ph - ${SPREAD[0].toFixed(2)}) / ${(SPREAD[1] - SPREAD[0]).toFixed(2)}, 0.0, 1.0)) * (uReach + 3.0);
  float take = 1.0 - smoothstep(front - 3.0, front, length(u));
  take *= 1.0 - ease(clamp((ph - ${GATHER[0].toFixed(2)}) / ${(GATHER[1] - GATHER[0]).toFixed(2)}, 0.0, 1.0));
  float h = mix(ring, liquid, take); // above 0: burning, in tiles

  // Colors: a soft glow outside the flame, the edge, the flame, then the pale glow where it has burnt through.
  float glow = smoothstep(-0.7, 0.05, h);
  vec3 c = mix(uEdge, uFlame, smoothstep(0.3, 1.0, h));
  float core = smoothstep(1.0, 1.9, h);
  c = mix(c, mix(uCore, mix(uEdge, uFlame, 0.45), uDark), core);
  float a = glow * glow * mix(1.0, mix(0.9, ${DARK_CORE.toFixed(2)}, uDark), core);
  gl_FragColor = vec4(c * a, a);
}`;

// Pass 2: the glass, at full sharpness, over the fire.
const GLASS = `${HEAD}
uniform sampler2D uFire;
uniform vec2 uSize;    // canvas, device px
uniform float uDpr;
uniform vec2 uBox;     // box, px
uniform vec2 uOrigin;  // where the first tile starts, px
uniform vec2 uCount;   // tiles across and down
uniform float uTile;
uniform float uGap;
uniform float uRadius;
uniform float uDark;   // 1 on a dark page

float box(vec2 l, float hw, float r) {
  vec2 q = abs(l) - vec2(hw - r);
  return length(max(q, 0.0)) + min(max(q.x, q.y), 0.0) - r;
}
vec4 fire(vec2 p) {
  return texture2D(uFire, clamp(p / uBox, 0.0, 1.0));
}

void main() {
  vec2 pos = gl_FragCoord.xy / uDpr; // px, y up
  float pitch = uTile + uGap;
  vec2 cell = floor((pos - uOrigin + uGap * 0.5) / pitch);
  bool inGrid = all(greaterThanEqual(cell, vec2(0.0))) && all(lessThan(cell, uCount));
  vec2 ctr = uOrigin + cell * pitch + uTile * 0.5;
  vec2 l = pos - ctr;
  float hw = uTile * 0.5;
  float sd = inGrid ? box(l, hw, uRadius) : 1e4;

  // The gaps: the fire as it is, with a faint shadow under each tile.
  vec2 gridMin = uOrigin, gridMax = uOrigin + uCount * pitch - uGap;
  vec2 out2 = max(gridMin - pos, pos - gridMax);
  float edge = 1.0 - smoothstep(0.0, uGap * 2.0 + 4.0, max(out2.x, out2.y));
  vec4 gap = fire(pos) * edge;
  float sh = inGrid ? (1.0 - smoothstep(-1.0, 5.0, box(l + vec2(-1.0, 2.0), hw, uRadius))) : 0.0;
  sh *= mix(0.05, 0.35, uDark) * (1.0 - gap.a);
  gap = gap + vec4(0.0, 0.0, 0.0, sh) * (1.0 - gap.a);

  vec4 col = gap;
  float inside = clamp(0.5 - sd * uDpr, 0.0, 1.0);
  if (inside > 0.0) {
    // The rim's slope, for the bend and the light.
    float e = 0.75;
    vec2 n = vec2(box(l + vec2(e, 0.0), hw, uRadius) - box(l - vec2(e, 0.0), hw, uRadius),
                  box(l + vec2(0.0, e), hw, uRadius) - box(l - vec2(0.0, e), hw, uRadius));
    n = length(n) > 1e-4 ? normalize(n) : vec2(0.0);
    float bevel = smoothstep(-uTile * ${BEVEL.toFixed(3)}, 0.0, sd);
    bevel *= bevel;

    // A lens: the middle of the tile magnified, the rim bending in what lies just beyond it, frosted.
    vec2 s = ctr + l * ${LENS.toFixed(3)} + n * bevel * ${BEND.toFixed(3)} * hw;
    float fr = uTile * ${FROST.toFixed(3)};
    vec4 f = fire(s) * 0.28;
    f += fire(s + vec2(fr, 0.0)) * 0.12;
    f += fire(s - vec2(fr, 0.0)) * 0.12;
    f += fire(s + vec2(0.0, fr)) * 0.12;
    f += fire(s - vec2(0.0, fr)) * 0.12;
    f += fire(s + vec2(fr, fr) * 0.7) * 0.06;
    f += fire(s - vec2(fr, fr) * 0.7) * 0.06;
    f += fire(s + vec2(fr, -fr) * 0.7) * 0.06;
    f += fire(s - vec2(fr, -fr) * 0.7) * 0.06;

    // The glass itself: a frosted body, light caught on the top left, a little shade on the bottom right.
    vec2 lightDir = vec2(-0.7071, 0.7071);
    float facing = dot(n, lightDir);
    float corner = dot(l / hw, lightDir);
    float veil = mix(0.16, 0.05, uDark);
    vec4 body = mix(vec4(0.45, 0.5, 0.6, 1.0) * 0.045, vec4(1.0, 1.0, 1.0, 1.0) * 0.035, uDark);
    vec4 t = f * (1.0 - veil) + vec4(veil) * f.a;
    // The rim reflects the liquid just outside the tile, so the glass glows where the liquid comes close.
    vec4 refl = fire(pos + n * uTile * 0.3) * bevel * ${SHEEN.toFixed(3)};
    t = refl + t * (1.0 - refl.a);
    t = t + body * (1.0 - t.a);
    float rim = bevel * max(0.0, facing) * mix(0.75, 0.14, uDark);
    float glint = smoothstep(0.45, 1.25, corner) * (1.0 - bevel * 0.5) * mix(0.42, 0.07, uDark);
    float shade = bevel * max(0.0, -facing) * mix(0.05, 0.3, uDark);
    vec4 lit = vec4(1.0) * clamp(rim + glint, 0.0, 1.0);
    t = lit + t * (1.0 - lit.a);
    t = vec4(0.0, 0.0, 0.0, shade) + t * (1.0 - shade);
    col = mix(gap, t, inside);
  }
  gl_FragColor = col;
}`;

/* ---------- small helpers ---------- */

const num = (v: unknown, fallback: number, min: number, max: number) =>
  typeof v === "number" && Number.isFinite(v) ? Math.min(max, Math.max(min, v)) : fallback;

type RGBA = [number, number, number, number];

/** Any CSS color as [r, g, b, a] (0 to 1), worked out by painting it, so every color format works. */
let probe: CanvasRenderingContext2D | null = null;
function toRgba(color: string): RGBA {
  probe ??= document.createElement("canvas").getContext("2d", { willReadFrequently: true });
  if (!probe) return [0.5, 0.5, 0.5, 1];
  probe.clearRect(0, 0, 1, 1);
  probe.fillStyle = "#808080";
  probe.fillStyle = color;
  probe.fillRect(0, 0, 1, 1);
  const [r, g, b, a] = probe.getImageData(0, 0, 1, 1).data;
  return [r / 255, g / 255, b / 255, a / 255];
}

/* ---------- the background ---------- */

export function BurningGlass({
  tile = 72,
  gap = 6,
  radius = 14,
  speed = 1,
  heat = 0.5,
  colors,
  intro = true,
  className,
  children,
  ...rest
}: BurningGlassProps) {
  const rootRef = useRef<HTMLDivElement>(null);
  const layerRef = useRef<HTMLDivElement>(null);
  const refresh = useRef<() => void>(() => {});
  const nudge = useRef<() => void>(() => {});

  // Props the running code reads without starting over.
  const t0 = num(tile, 72, 16, 400);
  const opts = useRef({ tile: t0, gap: 0, radius: 0, speed: 1, heat: 0.5, colors: DEFAULT_COLORS, intro: true });
  opts.current = {
    tile: t0,
    gap: num(gap, 6, 0, t0),
    radius: num(radius, 14, 0, t0 / 2),
    speed: num(speed, 1, 0, 4),
    heat: num(heat, 0.5, 0, 1),
    colors: colors && colors.length === 3 ? colors : DEFAULT_COLORS,
    intro: intro !== false,
  };
  const colorKey = opts.current.colors.join("|");

  useEffect(() => {
    refresh.current();
  }, [t0, gap, radius, heat, colorKey]);
  useEffect(() => {
    nudge.current();
  }, [speed, intro]);

  useEffect(() => {
    const root = rootRef.current, layer = layerRef.current;
    if (!root || !layer) return;
    // A fresh canvas for every mount, so its graphics context can be handed back the moment it unmounts.
    const canvas = document.createElement("canvas");
    canvas.width = canvas.height = 0;
    layer.appendChild(canvas);

    const reduceMq = matchMedia("(prefers-reduced-motion: reduce)");
    let still = reduceMq.matches;

    let w = 0, h = 0, dpr = 1, fw = 1, fh = 1;
    let dark = 0;
    let rgb: [RGBA, RGBA, RGBA] = [toRgba(DEFAULT_COLORS[0]), toRgba(DEFAULT_COLORS[1]), toRgba(DEFAULT_COLORS[2])];
    let fireT = 0; // seconds of fire so far; only counts while it is on screen (the loop is worked out from it)
    let raf = 0, last = 0, onScreen = false, ready = false;

    /* WebGL */
    let gl: WebGLRenderingContext | null = null;
    let fireProg: WebGLProgram | null = null, glassProg: WebGLProgram | null = null;
    let tex: WebGLTexture | null = null, fbo: WebGLFramebuffer | null = null;
    let FU: Record<string, WebGLUniformLocation | null> = {};
    let GU: Record<string, WebGLUniformLocation | null> = {};

    const program = (frag: string) => {
      const g = gl!;
      const make = (type: number, src: string) => {
        const s = g.createShader(type)!;
        g.shaderSource(s, src);
        g.compileShader(s);
        return s;
      };
      const p = g.createProgram()!;
      g.attachShader(p, make(g.VERTEX_SHADER, VERT));
      g.attachShader(p, make(g.FRAGMENT_SHADER, frag));
      g.bindAttribLocation(p, 0, "p");
      g.linkProgram(p);
      return g.getProgramParameter(p, g.LINK_STATUS) ? p : null;
    };

    const initGL = () => {
      gl = canvas.getContext("webgl", {
        alpha: true,
        premultipliedAlpha: true,
        antialias: false,
        depth: false,
        stencil: false,
        powerPreference: "low-power",
      });
      if (!gl) return false;
      fireProg = program(FIRE);
      glassProg = program(GLASS);
      if (!fireProg || !glassProg) {
        gl = null;
        return false;
      }
      // One triangle that covers the whole canvas.
      gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
      gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
      gl.enableVertexAttribArray(0);
      gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
      tex = gl.createTexture();
      gl.bindTexture(gl.TEXTURE_2D, tex);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      fbo = gl.createFramebuffer();
      FU = {};
      for (const n of ["uRes", "uBox", "uPitch", "uPhase", "uOpen", "uReach", "uHeat", "uDark", "uEdge", "uFlame", "uCore"])
        FU[n] = gl.getUniformLocation(fireProg, n);
      GU = {};
      for (const n of ["uFire", "uSize", "uDpr", "uBox", "uOrigin", "uCount", "uTile", "uGap", "uRadius", "uDark"])
        GU[n] = gl.getUniformLocation(glassProg, n);
      fw = fh = 0;
      return true;
    };

    // The page's theme, read from the text color: light text means a dark page.
    const readTheme = () => {
      const [r, g, b] = toRgba(getComputedStyle(root).color);
      dark = 0.2126 * r + 0.7152 * g + 0.0722 * b > 0.5 ? 1 : 0;
      const c = opts.current.colors;
      rgb = [toRgba(c[0]), toRgba(c[1]), toRgba(c[2])];
    };

    const layout = () => {
      w = root.offsetWidth;
      h = root.offsetHeight;
      const want = Math.min(window.devicePixelRatio || 1, 2);
      dpr = w * h * want * want > MAX_PIXELS ? Math.max(0.5, Math.sqrt(MAX_PIXELS / Math.max(1, w * h))) : want;
      const cw = Math.max(1, Math.round(w * dpr)), ch = Math.max(1, Math.round(h * dpr));
      if (canvas.width !== cw) canvas.width = cw;
      if (canvas.height !== ch) canvas.height = ch;
      if (!gl) return;
      const nw = Math.max(2, Math.ceil(w / FIRE_PX)), nh = Math.max(2, Math.ceil(h / FIRE_PX));
      if (nw !== fw || nh !== fh) {
        fw = nw;
        fh = nh;
        gl.bindTexture(gl.TEXTURE_2D, tex);
        gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, fw, fh, 0, gl.RGBA, gl.UNSIGNED_BYTE, null);
        gl.bindFramebuffer(gl.FRAMEBUFFER, fbo);
        gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, tex, 0);
        gl.bindFramebuffer(gl.FRAMEBUFFER, null);
      }
    };

    const render = () => {
      if (!gl || gl.isContextLost() || !fireProg || !glassProg) return;
      const o = opts.current;
      const pitch = o.tile + o.gap;

      // 1. The fire, small.
      gl.bindFramebuffer(gl.FRAMEBUFFER, fbo);
      gl.viewport(0, 0, fw, fh);
      gl.useProgram(fireProg);
      gl.uniform2f(FU.uRes, fw, fh);
      gl.uniform2f(FU.uBox, w, h);
      gl.uniform1f(FU.uPitch, pitch);
      // The loop starts again every LOOP seconds from the same ring. The very first ring opens from a point.
      const open = still || !o.intro ? 1 : 1 - Math.pow(1 - Math.min(1, fireT / IGNITE), 3);
      gl.uniform1f(FU.uPhase, still ? STILL_AT : (fireT % LOOP) / LOOP);
      gl.uniform1f(FU.uOpen, open);
      gl.uniform1f(FU.uReach, Math.hypot(w, h) / 2 / pitch);
      gl.uniform1f(FU.uHeat, o.heat);
      gl.uniform1f(FU.uDark, dark);
      gl.uniform3f(FU.uEdge, rgb[0][0], rgb[0][1], rgb[0][2]);
      gl.uniform3f(FU.uFlame, rgb[1][0], rgb[1][1], rgb[1][2]);
      gl.uniform3f(FU.uCore, rgb[2][0], rgb[2][1], rgb[2][2]);
      gl.drawArrays(gl.TRIANGLES, 0, 3);

      // 2. The glass over it, full size. Only whole tiles, centered, so the wall never ends in a cut tile.
      gl.bindFramebuffer(gl.FRAMEBUFFER, null);
      gl.viewport(0, 0, canvas.width, canvas.height);
      gl.useProgram(glassProg);
      const cols = Math.max(1, Math.floor((w - o.gap) / pitch)), rows = Math.max(1, Math.floor((h - o.gap) / pitch));
      const gridW = cols * pitch - o.gap, gridH = rows * pitch - o.gap;
      gl.activeTexture(gl.TEXTURE0);
      gl.bindTexture(gl.TEXTURE_2D, tex);
      gl.uniform1i(GU.uFire, 0);
      gl.uniform2f(GU.uSize, canvas.width, canvas.height);
      gl.uniform1f(GU.uDpr, canvas.width / Math.max(1, w));
      gl.uniform2f(GU.uBox, w, h);
      gl.uniform2f(GU.uOrigin, Math.round((w - gridW) / 2), Math.round((h - gridH) / 2));
      gl.uniform2f(GU.uCount, cols, rows);
      gl.uniform1f(GU.uTile, o.tile);
      gl.uniform1f(GU.uGap, o.gap);
      gl.uniform1f(GU.uRadius, o.radius);
      gl.uniform1f(GU.uDark, dark);
      gl.clearColor(0, 0, 0, 0);
      gl.clear(gl.COLOR_BUFFER_BIT);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    };

    const paintAll = () => {
      if (!ready) return;
      layout();
      readTheme();
      render();
    };

    const running = () => onScreen && !document.hidden && !still && opts.current.speed > 0 && !!gl;

    const frame = (now: number) => {
      raf = 0;
      if (!running()) {
        last = 0;
        return;
      }
      const dt = Math.min(0.064, last ? (now - last) / 1000 : 0.016);
      last = now;
      fireT += dt * opts.current.speed;
      render();
      raf = requestAnimationFrame(frame);
    };

    const wake = () => {
      if (!raf && ready && running()) raf = requestAnimationFrame(frame);
    };

    const onVisibility = () => {
      if (document.hidden) {
        cancelAnimationFrame(raf);
        raf = 0;
        last = 0;
      } else wake();
    };
    // Browser zoom changes the pixel ratio without changing the box size.
    let lastDpr = window.devicePixelRatio;
    const onResize = () => {
      if (window.devicePixelRatio !== lastDpr) {
        lastDpr = window.devicePixelRatio;
        paintAll();
      }
    };
    const onReduce = () => {
      still = reduceMq.matches;
      render();
      wake();
    };
    // The graphics card can drop the canvas (a driver reset, too many canvases); it comes back on its own.
    const onLost = (e: Event) => {
      e.preventDefault();
      cancelAnimationFrame(raf);
      raf = 0;
    };
    const onRestored = () => {
      if (initGL()) {
        paintAll();
        wake();
      }
    };

    document.addEventListener("visibilitychange", onVisibility);
    window.addEventListener("resize", onResize);
    reduceMq.addEventListener("change", onReduce);
    canvas.addEventListener("webglcontextlost", onLost);
    canvas.addEventListener("webglcontextrestored", onRestored);

    // The fire burns only while the box is on screen, so the opening plays when someone can see it.
    const io = new IntersectionObserver(([entry]) => {
      onScreen = entry.isIntersecting;
      if (onScreen && !ready) {
        ready = true;
        if (initGL()) paintAll();
      }
      if (!onScreen) {
        cancelAnimationFrame(raf);
        raf = 0;
        last = 0;
      }
      wake();
    });
    io.observe(root);

    let lastW = -1, lastH = -1;
    const ro = new ResizeObserver(() => {
      if (root.offsetWidth === lastW && root.offsetHeight === lastH) return;
      lastW = root.offsetWidth;
      lastH = root.offsetHeight;
      paintAll();
    });
    ro.observe(root);

    // The glass follows the theme: a class or data-theme change on the page, or the system switching.
    const recolor = () => {
      if (!ready) return;
      readTheme();
      render();
    };
    const mo = new MutationObserver(recolor);
    mo.observe(document.documentElement, { attributes: true, attributeFilter: ["class", "style", "data-theme"] });
    const darkMq = matchMedia("(prefers-color-scheme: dark)");
    darkMq.addEventListener("change", recolor);

    refresh.current = paintAll;
    // A new speed (0 holds it still) or intro: draw once and run on if it should.
    nudge.current = () => {
      if (!ready) return;
      render();
      wake();
    };

    return () => {
      refresh.current = () => {};
      nudge.current = () => {};
      cancelAnimationFrame(raf);
      document.removeEventListener("visibilitychange", onVisibility);
      window.removeEventListener("resize", onResize);
      reduceMq.removeEventListener("change", onReduce);
      darkMq.removeEventListener("change", recolor);
      canvas.removeEventListener("webglcontextlost", onLost);
      canvas.removeEventListener("webglcontextrestored", onRestored);
      io.disconnect();
      ro.disconnect();
      mo.disconnect();
      // Hand the graphics card its canvas back right away, so many on one page never run out.
      gl?.getExtension("WEBGL_lose_context")?.loseContext();
      gl = null;
      canvas.remove();
    };
  }, []);

  return (
    <div ref={rootRef} className={className ? `ibg ${className}` : "ibg"} {...rest}>
      <style>{CSS}</style>
      <div ref={layerRef} className="ibg-layer" aria-hidden="true" />
      {children}
    </div>
  );
}

export default BurningGlass;
