"use client";

/**
 * Peel Back, from Impeccable.
 *
 * A before and after without a slider. The "after" picture lies underneath and
 * the "before" is a sheet stuck on top of it, with its corner already peeled
 * back. Pull the corner and the rest comes off; let go early and it lies down
 * again.
 *
 * Give it only `after` and the sheet is a clear film over it: ribbed like
 * fluted glass, or plainly frosted. The ribs belong to the film, so they turn
 * with the loose part and cross the ones below. Give it a `before` too and the
 * sheet is a print of that picture, with a paper back.
 *
 * Drag it, tap it, or use the arrow keys. It draws only while something moves.
 * No packages: one WebGL canvas over normal pictures. Without WebGL the before
 * is cut along a straight diagonal instead.
 */

import { useEffect, useId, useRef, useState, type HTMLAttributes } from "react";

export type PeelBackProps = Omit<HTMLAttributes<HTMLDivElement>, "children" | "onChange"> & {
  /** The picture underneath. From another domain it needs CORS headers. */
  after: string;
  /** The picture printed on the sheet. Leave it out for a clear film over the after picture. */
  before?: string;
  /** The kind of film, when there is no `before`: fluted like ribbed glass, or evenly frosted. */
  film?: "ribbed" | "frosted";
  /** Describes the picture underneath. */
  afterAlt?: string;
  /** Describes the picture on the sheet. */
  beforeAlt?: string;
  /** How much is peeled off at rest, from 0 to 100. */
  defaultPeel?: number;
  /** Set it to move the sheet from your own code. It glides there. */
  peel?: number;
  /** The sheet stays where you let go, instead of lying down again or falling open. */
  stay?: boolean;
  /** Peel the corner back once, the first time it is seen. */
  intro?: boolean;
  /** Shape of the picture, like "4 / 5". Pictures fill it, cropped to fit. */
  aspectRatio?: string;
  /** Corners. Any CSS length or token. */
  radius?: string;
  /** How strongly the film blurs, from 0.3 to 2. */
  frost?: number;
  /** Color of the back of a print. Any CSS color, var(--…) too. */
  paper?: string;
  /** Name of the control for screen readers. */
  label?: string;
  /** Runs with the new value, 0 to 100, when it is dragged, tapped or moved with the keys. */
  onChange?: (peel: number) => void;
};

/* ---------- tuning (the design: keep as written) ---------- */

const BEND = 0.088; // radius of the bend, as a share of the width
const BEND_PX: [number, number] = [13, 58]; // and its limits
const TILT: [number, number] = [50, 85]; // degrees: a small peel runs across the corner, a big one lies almost level
const OPEN = 88; // where it comes to rest once you pull it past half
const MOST = 96; // by hand it never comes off completely
const TURN = 20; // pulled back this much from there, it lies down again
const FLICK = 0.16; // seconds: how far ahead a quick pull counts when you let go

const HAND = 24; // how quickly the corner follows your hand
const CALM = 5.2; // falling open, a tap or a key
const BACK = 8.5; // lying down again is quicker
const SHOW = 3.1; // your own code and the intro: slower still
const LIFT = 3.5; // with a mouse over it, this much more is peeled

const ROOM = [0.2, 0.05, 0.1, 0.22]; // canvas around the picture for the loose part: left, top, right, bottom
const MAX_PIXELS = 4_000_000; // a very large one draws a little softer instead
const MAX_PICTURE = 2048;
const SOFT = 260; // the blur is made on a small copy, this many pixels wide

const RIBS = 21; // ribs across the picture
const LENS = 2.7; // each rib gathers a strip this many times its own width
const RIB_SOFT = 0.36; // ribbed film blurs this much less than frosted film

const CSS = `
:where(.ipb) { width: 100%; }
.ipb { position: relative; isolation: isolate; touch-action: pan-y pinch-zoom; cursor: grab; user-select: none; -webkit-user-select: none; -webkit-touch-callout: none; -webkit-tap-highlight-color: transparent; }
.ipb[data-drag] { cursor: grabbing; }
.ipb-pic { position: absolute; inset: 0; width: 100%; height: 100%; max-width: none; object-fit: cover; display: block; border-radius: inherit; pointer-events: none; }
.ipb-sheet { position: absolute; inset: 0; overflow: hidden; border-radius: inherit; clip-path: var(--ipb-cut); pointer-events: none; }
.ipb-film { filter: blur(calc(var(--ipb-frost) * 10px)) saturate(.88) brightness(1.06); transform: scale(1.06); }
.ipb canvas { position: absolute; display: block; pointer-events: none; opacity: 0; }
.ipb[data-live] canvas { opacity: 1; }
.ipb[data-live] .ipb-sheet, .ipb[data-live] > .ipb-pic { opacity: 0; }
.ipb-key { position: absolute; inset: 0; border-radius: inherit; outline: none; }
.ipb-key:focus-visible { box-shadow: 0 0 0 2px var(--background, var(--bg, #fff)), 0 0 0 4px var(--ring, currentColor); }
.ipb-ink { display: none; }`;

/* ---------- the graphics card part ---------- */

const VERT = `#version 300 es
in vec2 a;
out vec2 vUv;
void main() { vUv = a * 0.5 + 0.5; gl_Position = vec4(a, 0.0, 1.0); }`;

// Draws the picture small, with room around it, so its colors can run out over the edges.
const COPY = `#version 300 es
precision highp float;
uniform sampler2D uPic;
uniform vec2 uBox, uFit;
uniform vec4 uPad;
uniform float uRadius;
in vec2 vUv;
out vec4 color;
void main() {
  vec2 p = vUv * (uBox + uPad.xy + uPad.zw) - uPad.xy;
  vec2 h = uBox * 0.5, c = abs(p - h) - h + uRadius;
  float sd = length(max(c, 0.0)) + min(max(c.x, c.y), 0.0) - uRadius;
  vec4 t = texture(uPic, (p / uBox - 0.5) * uFit + 0.5);
  color = t * clamp(0.5 - sd / max(fwidth(sd), 0.001), 0.0, 1.0);
}`;

const BLUR = `#version 300 es
precision highp float;
uniform sampler2D uPic;
uniform vec2 uStep;
in vec2 vUv;
out vec4 color;
void main() {
  vec4 sum = vec4(0.0);
  float all = 0.0;
  for (int i = -12; i <= 12; i++) {
    float w = exp(-float(i * i) / 60.0);
    sum += texture(uPic, vUv + uStep * float(i)) * w;
    all += w;
  }
  color = sum / all;
}`;

const SHEET = `#version 300 es
precision highp float;
uniform sampler2D uAfter, uBefore, uSoft, uSofter;
uniform vec2 uBox, uFitA, uFitB, uAway; // uAway: from the fold toward the corner that came off
uniform vec4 uPad;
uniform vec3 uPaper;
uniform float uFold, uBend, uRadius, uPx, uPrint, uRib; // uRib: width of a rib, 0 for frosted film
in vec2 vUv;
out vec4 color;
const float PI = 3.14159265;

float edge(vec2 p) {
  vec2 h = uBox * 0.5, c = abs(p - h) - h + uRadius;
  return length(max(c, 0.0)) + min(max(c.x, c.y), 0.0) - uRadius;
}
float hash(vec2 p) { p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
vec2 fit(vec2 p, vec2 f) { return (p / uBox - 0.5) * f + 0.5; }

// The spot on the sheet that hangs over this place: the sheet runs up round the bend and lies back, face down.
vec2 loose(vec2 p, float s, float r) {
  float far = s < 0.0 ? PI * r - s : r * (PI - asin(min(s / r, 1.0)));
  return p + uAway * (far - s);
}

// What you see through the film at p. q is the spot on the film there, across is the way its ribs repeat on screen.
// Each rib is a small lens: it gathers a wider strip of the picture and bends red and blue a touch apart.
vec4 through(sampler2D pic, vec2 p, vec2 q, vec2 across, float stuck) {
  vec2 size = uBox + uPad.xy + uPad.zw;
  if (uRib < 0.5) return texture(pic, (p + uPad.xy) / size);
  float u = fract(q.x / uRib) - 0.5;
  vec2 off = across * uRib * ${LENS.toFixed(2)} * (u + 0.7 * u * abs(u));
  vec2 at = p + off, split = off * 0.1;
  vec2 to[3] = vec2[3](at - split, at, at + split);
  // Stuck to the picture, the last ribs look back into it. Only loose film can see past its sides.
  float rim = 7.0;
  if (stuck > 0.5) for (int i = 0; i < 3; i++) to[i].x = clamp(uBox.x - rim - abs(uBox.x - rim - (rim + abs(to[i].x - rim))), rim, uBox.x - rim);
  vec4 mid = texture(pic, (to[1] + uPad.xy) / size);
  float red = texture(pic, (to[0] + uPad.xy) / size).r, blue = texture(pic, (to[2] + uPad.xy) / size).b;
  return vec4(red, mid.g, blue, mid.a);
}
// The relief of the ribs: a bright side, a shaded side and a fine groove between them.
float relief(vec2 q) {
  if (uRib < 0.5) return 0.0;
  float u = fract(q.x / uRib), w = clamp(fwidth(q.x) / uRib, 0.01, 0.5);
  float groove = 1.0 - smoothstep(0.0, 0.05 + w, min(u, 1.0 - u));
  return (0.085 * exp(-pow((u - 0.24) / 0.13, 2.0)) - 0.075 * smoothstep(0.55, 1.0, u) - 0.05 * groove) * (1.0 - smoothstep(0.25, 0.5, w));
}

void main() {
  vec2 uv = vec2(vUv.x, 1.0 - vUv.y); // the screen counts from the bottom
  vec2 p = uv * (uBox + uPad.xy + uPad.zw) - uPad.xy;
  float r = max(uBend, 0.01);
  float s = dot(p, uAway) - uFold; // how far past the fold
  float t = s / r;
  float film = 1.0 - uPrint;

  // 1. The picture underneath, sharp.
  float sd = edge(p);
  float inside = clamp(0.5 - sd / uPx, 0.0, 1.0);
  vec4 o = vec4(texture(uAfter, fit(p, uFitA)).rgb, 1.0) * inside;

  // The bend leaves a soft shade on it.
  float along = 1.0 - smoothstep(-r * 0.4, r * 0.8, edge(p + uAway * (r * 0.6 - s)));
  float under = exp(-max(s - r, 0.0) / (r * mix(0.95, 0.6, film))) * along * smoothstep(0.0, 6.0, r);
  o.rgb *= 1.0 - under * mix(0.46, 0.2, film);
  o.a = max(o.a, under * mix(0.1, 0.03, film) * smoothstep(-r * 0.4, r, s));

  // 2. The part of the sheet that still sticks, and the first quarter of the bend as it lifts off.
  float bent = smoothstep(0.0, 0.35, t);
  vec2 q1 = s < 0.0 ? p : p + uAway * (r * asin(min(t, 1.0)) - s);
  float sd1 = edge(q1);
  float w1 = clamp(fwidth(sd1), uPx, uPx * 5.0);
  float over = clamp(0.5 - (s - r) / uPx, 0.0, 1.0); // 0 past the outline of the bend
  float c1 = clamp(0.5 - sd1 / w1, 0.0, 1.0) * over;
  if (uPrint > 0.5) {
    vec3 ink = texture(uBefore, fit(q1, uFitB)).rgb * (1.0 - 0.5 * bent);
    o = mix(o, vec4(ink, 1.0), c1);
  } else {
    vec4 soft = through(uSoft, p, q1, vec2(1.0, 0.0), 1.0);
    vec3 haze = mix(soft.rgb / max(soft.a, 0.02), vec3(0.86, 0.88, 0.9), 0.09) + relief(q1);
    vec4 lying = vec4(clamp(haze, 0.0, 1.0), 1.0) * inside;
    vec4 lifted = soft * 0.96 + vec4(0.03) * (1.0 - soft.a);
    o = mix(o, mix(lying, lifted, bent), c1);
  }

  // 3. The loose part throws its shadow on the sheet below it, a little down and to the right.
  vec2 ps = p - vec2(0.16, 0.42) * r;
  float ss = dot(ps, uAway) - uFold;
  float gap = edge(loose(ps, ss, r));
  float shade = (1.0 - smoothstep(-r * 0.7, r * 0.95, gap)) * (1.0 - smoothstep(-r * 0.2, r, ss)) * smoothstep(0.0, 6.0, r);
  shade *= mix(0.42, 0.24, film);
  o.rgb *= 1.0 - shade * mix(0.0, 1.0, step(s, r));
  o.a = max(o.a, shade * 0.5 * step(s, r));

  // 4. The loose part itself.
  vec2 q2 = loose(p, s, r);
  float sd2 = edge(q2);
  float w2 = clamp(fwidth(sd2), uPx, uPx * 5.0);
  float c2 = clamp(0.5 - sd2 / w2, 0.0, 1.0) * over;
  float up = clamp(t, 0.0, 1.0);          // 0 lying back flat, 1 at the outline of the bend
  float tone = 0.0;
  if (uPrint > 0.5) {
    // Bare paper, with the print showing through a little.
    vec3 ghost = textureLod(uBefore, fit(q2, uFitB), 2.5).rgb;
    float grain = hash(floor(q2 * 1.4)) * 0.5 + hash(floor(q2 * vec2(0.5, 1.9))) * 0.5;
    vec3 back = uPaper * (0.965 + 0.035 * grain) * mix(vec3(1.0), ghost, 0.12);
    float roll = smoothstep(-1.6, 0.35, t);
    back *= 1.0 + 0.05 * exp(-pow((t + 0.35) / 0.45, 2.0)) - 0.1 * roll - 0.42 * up * up * up;
    o = mix(o, vec4(back, 1.0), c2);
  } else {
    vec2 across = vec2(1.0, 0.0) - 2.0 * uAway.x * uAway; // the ribs, turned over with the film
    vec4 veil = through(uSofter, p, q2, across, 0.0);
    vec4 body = veil * 0.955 + vec4(vec3(0.045), 0.045 + 0.035 * (1.0 - veil.a));
    body.rgb += (relief(q2) * 1.15 + 0.015) * max(veil.a, 0.3);
    // Light runs along the bend, and the film looks thicker right at its outline.
    body.rgb += 0.13 * exp(-pow((t - 0.5) / 0.26, 2.0)) * body.a;
    body.rgb *= 1.0 - 0.16 * smoothstep(0.8, 1.0, t);
    o = mix(o, body, c2);
  }

  // 5. The outline of the bend is a hair brighter.
  if (uPrint < 0.5) o = mix(o, vec4(1.0), (1.0 - smoothstep(0.3, 1.5, abs(s - r + uPx) / uPx)) * c2 * 0.4);

  // 6. The cut edge of the sheet catches the light: a hair of white with a hair of shade outside it.
  float past = step(s, r) * smoothstep(0.0, 5.0, r);
  float line2 = (1.0 - smoothstep(0.45, 1.35, abs(sd2 + w2 * 0.5) / max(w2, 0.6))) * past;
  float line1 = (1.0 - smoothstep(0.45, 1.35, abs(sd1 + w1 * 0.5) / max(w1, 0.6))) * past * step(0.0, s) * (1.0 - c2);
  float outer = (1.0 - smoothstep(0.4, 1.6, abs(sd2 / max(w2, 0.6) - 1.0))) * past;
  o = mix(o, vec4(0.0, 0.0, 0.0, 1.0), outer * mix(0.1, 0.13, film));
  o = mix(o, vec4(1.0), max(line2 * mix(0.35, 0.72, film), line1 * mix(0.0, 0.5, film)));

  // The canvas ends softly, so a long sheet never looks cut off.
  vec2 lo = p + uPad.xy, hi = uBox + uPad.zw - p;
  vec2 w = max(vec2(uPad.x, uPad.w), 1.0);
  float fade = smoothstep(0.0, w.x * 0.7, lo.x) * smoothstep(0.0, w.y * 0.8, hi.y) * smoothstep(0.0, max(uPad.z, 1.0) * 0.7, hi.x);
  o *= mix(fade, 1.0, inside);
  o.rgb += (hash(gl_FragCoord.xy) - 0.5) / 255.0 * o.a; // no bands in the soft colors
  color = clamp(o, 0.0, 1.0);
  color.rgb = min(color.rgb, color.a);
}`;

type Program = { p: WebGLProgram; at: (name: string) => WebGLUniformLocation | null };

function program(gl: WebGL2RenderingContext, frag: string): Program {
  const p = gl.createProgram()!;
  for (const [type, text] of [[gl.VERTEX_SHADER, VERT], [gl.FRAGMENT_SHADER, frag]] as const) {
    const s = gl.createShader(type)!;
    gl.shaderSource(s, text);
    gl.compileShader(s);
    gl.attachShader(p, s);
    gl.deleteShader(s);
  }
  gl.bindAttribLocation(p, 0, "a");
  gl.linkProgram(p);
  if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(p) ?? "link failed");
  const known = new Map<string, WebGLUniformLocation | null>();
  return {
    p,
    at: (name) => {
      if (!known.has(name)) known.set(name, gl.getUniformLocation(p, name));
      return known.get(name)!;
    },
  };
}

type Picture = { t: WebGLTexture | null; ratio: number };

/** A picture as a texture. Throws when another site does not let its pixels be read. */
function picture(gl: WebGL2RenderingContext, img: HTMLImageElement): Picture {
  const nw = img.naturalWidth || 1200, nh = img.naturalHeight || 1500;
  const k = Math.min(1, MAX_PICTURE / Math.max(nw, nh));
  const c = document.createElement("canvas");
  c.width = Math.max(1, Math.round(nw * k));
  c.height = Math.max(1, Math.round(nh * k));
  const g = c.getContext("2d")!;
  g.fillStyle = "#fff"; // a see-through picture still lies on something
  g.fillRect(0, 0, c.width, c.height);
  g.drawImage(img, 0, 0, c.width, c.height);
  const t = gl.createTexture();
  gl.bindTexture(gl.TEXTURE_2D, t);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, c);
  gl.generateMipmap(gl.TEXTURE_2D);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  return { t, ratio: nw / nh };
}

/* ---------- the fold ---------- */

const between = (n: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, n));
const percent = (n: number | undefined, or: number) => (typeof n === "number" && Number.isFinite(n) ? between(n, 0, 100) : or);
const elsewhere = (src: string) => /^(https?:)?\/\//.test(src);

/** The part of the picture the sheet still covers, as corner points: everything before `line`, measured along (nx, ny). */
function covered(w: number, h: number, nx: number, ny: number, line: number) {
  const box = [[0, 0], [w, 0], [w, h], [0, h]];
  const out: number[][] = [];
  box.forEach((a, i) => {
    const b = box[(i + 1) % 4];
    const da = a[0] * nx + a[1] * ny - line, db = b[0] * nx + b[1] * ny - line;
    if (da <= 0) out.push(a);
    if (da * db < 0) out.push([a[0] + ((b[0] - a[0]) * da) / (da - db), a[1] + ((b[1] - a[1]) * da) / (da - db)]);
  });
  return out;
}

/** How much of the picture lies past `line`, 0 to 1. */
function shown(w: number, h: number, nx: number, ny: number, line: number) {
  const c = covered(w, h, nx, ny, line);
  let twice = 0;
  c.forEach((a, i) => {
    const b = c[(i + 1) % c.length];
    twice += a[0] * b[1] - b[0] * a[1];
  });
  return between(1 - Math.abs(twice) / 2 / (w * h), 0, 1);
}

/** The way a sheet that is `n` percent off is peeled: across the corner at first, almost level at the end. */
function direction(n: number) {
  const k = between((n / 100 - 0.12) / 0.7, 0, 1);
  const angle = ((TILT[0] + (TILT[1] - TILT[0]) * k * k * (3 - 2 * k)) * Math.PI) / 180;
  return [Math.cos(angle), -Math.sin(angle)];
}

/** The straight cut that shows before the canvas is ready, and instead of it without WebGL. */
function cut(n: number) {
  const [nx, ny] = direction(n);
  let lo = ny, hi = nx;
  for (let i = 0; i < 22; i++) {
    const mid = (lo + hi) / 2;
    if (shown(1, 1, nx, ny, mid) > n / 100) lo = mid;
    else hi = mid;
  }
  const c = covered(1, 1, nx, ny, hi);
  return c.length > 2 ? `polygon(${c.map(([x, y]) => `${(x * 100).toFixed(2)}% ${(y * 100).toFixed(2)}%`).join(", ")})` : "polygon(0% 0%, 0% 0%, 0% 0%)";
}

const EDGE = 1.09; // while little is loose, the bend is as tight as the loose part allows

export function PeelBack({
  after,
  before,
  film = "ribbed",
  afterAlt = "After",
  beforeAlt = "Before",
  defaultPeel = 30,
  peel,
  stay = false,
  intro = true,
  aspectRatio = "4 / 5",
  radius = "var(--radius-xl, .75rem)",
  frost = 1,
  paper = "#f4f2ed",
  label = "Peel back the before picture",
  onChange,
  className = "",
  style,
  ...rest
}: PeelBackProps) {
  const root = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const under = useRef<HTMLImageElement>(null);
  const top = useRef<HTMLImageElement>(null);
  const ink = useRef<HTMLSpanElement>(null);
  const key = useRef<HTMLDivElement>(null);
  const hint = useId();

  const home = percent(peel, percent(defaultPeel, 30));
  const haze = Number.isFinite(frost) ? between(frost, 0.3, 2) : 1;
  const ribbed = !before && film !== "frosted";
  const [start] = useState(intro && peel === undefined ? 0 : home);
  const first = useRef(start);
  const [bare, setBare] = useState(false); // a picture that only loads without asking for its pixels
  const [round, setRound] = useState(0); // a new canvas after the graphics card lost the old one

  const live = useRef({ stay, home, onChange, haze, ribbed });
  useEffect(() => {
    live.current = { stay, home, onChange, haze, ribbed };
  });

  // What the effect below hands to the rest of the component.
  const go = useRef<(to: number, pace: number, tell: boolean) => void>(() => {});
  const redraw = useRef<() => void>(() => {});

  useEffect(() => {
    const box = root.current!, cv = canvas.current!, imgA = under.current!, imgB = top.current, knob = key.current!;
    const still = window.matchMedia("(prefers-reduced-motion: reduce)");
    let W = 1, H = 1, bend = 30, corner = 0, dpr = 1;
    let pad = [0, 0, 0, 0];
    let seen = false, frame = 0, last = 0, gone = false;
    let introOver = !(intro && peel === undefined) || first.current !== 0;

    // The loose corner: how far it has come from its place, in shares of the picture's width and height.
    const at = { x: 0, y: 0, vx: 0, vy: 0 };
    const to = { x: 0, y: 0 };
    let want: number | null = first.current; // the percent it is heading for, or null while it follows a hand
    let value = first.current;
    let pace = SHOW;
    const loose = { x: 1, v: 0 }; // how loosely it bends
    let hover = false;
    let hold: { id: number; x: number; y: number; ox: number; oy: number; x0: number; y0: number; far: number; from: number; pull: boolean; on: boolean } | null = null;

    /* -- from the corner to the fold, and back -- */
    const fold = (x: number, y: number, slack = 1) => {
      const dx = -x * W, dy = y * H; // left and down, px
      const d = Math.hypot(dx, dy);
      const full = bend * slack;
      let nx = dx / (d || 1), ny = -dy / (d || 1);
      if (d < 0.5) [nx, ny] = direction(0);
      const tight = d < Math.PI * full * 1.2;
      const length = tight ? d / EDGE : (d + Math.PI * full) / 2; // sheet past the fold, up to the corner
      const r = tight ? (length * (2 - EDGE)) / Math.PI : full;
      return { nx, ny, r, line: W * nx - length }; // the corner sits at (W, 0)
    };
    const off = (x: number, y: number) => {
      const f = fold(x, y);
      return f.r < 0.05 ? 0 : shown(W, H, f.nx, f.ny, f.line + f.r) * 100;
    };
    const place = (n: number) => {
      if (n <= 0) return { x: 0, y: 0 };
      const [nx, ny] = direction(n);
      let lo = 0, hi = 2.4 * (W + H);
      for (let i = 0; i < 26; i++) {
        const mid = (lo + hi) / 2;
        if (off((-nx * mid) / W, (-ny * mid) / H) < n) lo = mid;
        else hi = mid;
      }
      return { x: (-nx * hi) / W, y: (-ny * hi) / H };
    };

    /* -- the drawing -- */
    let gl: WebGL2RenderingContext | null = null;
    let draw: (() => void) | null = null;
    let soften: (() => void) | null = null;

    const measure = () => {
      W = Math.max(1, box.clientWidth);
      H = Math.max(1, box.clientHeight);
      bend = Math.min(between(W * BEND, BEND_PX[0], BEND_PX[1]), Math.min(W, H) / 5);
      corner = Math.min(parseFloat(getComputedStyle(imgA).borderTopLeftRadius) || 0, W / 2, H / 2);
      const side = box.getBoundingClientRect();
      const k = side.width / W || 1;
      const wide = document.documentElement.clientWidth;
      // Room for the loose part, but never so much that the page can scroll sideways.
      pad = [
        Math.min(W * ROOM[0], Math.max(0, side.left / k)),
        W * ROOM[1],
        Math.min(W * ROOM[2], Math.max(0, (wide - side.right) / k)),
        H * ROOM[3],
      ].map(Math.floor);
      const w = W + pad[0] + pad[2], h = H + pad[1] + pad[3];
      dpr = Math.min(window.devicePixelRatio || 1, 2, Math.sqrt(MAX_PIXELS / (w * h)));
      cv.style.cssText = `left:${-pad[0]}px;top:${-pad[1]}px;width:${w}px;height:${h}px`;
      const cw = Math.max(1, Math.round(w * dpr)), ch = Math.max(1, Math.round(h * dpr));
      if (cv.width !== cw) cv.width = cw;
      if (cv.height !== ch) cv.height = ch;
      soften?.();
    };

    /** Any CSS color, read from the page, as three numbers. */
    const pen = document.createElement("canvas").getContext("2d", { willReadFrequently: true });
    const paperColor = () => {
      if (!pen) return [0.96, 0.95, 0.93];
      pen.canvas.width = pen.canvas.height = 1; // also clears it
      pen.fillStyle = "#f4f2ed";
      pen.fillStyle = getComputedStyle(ink.current!).color;
      pen.fillRect(0, 0, 1, 1);
      const [r, g, b] = pen.getImageData(0, 0, 1, 1).data;
      return [r / 255, g / 255, b / 255];
    };
    let sheet = paperColor();

    const paint = () => {
      if (draw) draw();
      else box.style.setProperty("--ipb-cut", cut(off(at.x, at.y)));
    };

    const begin = () => {
      if (gone || draw || bare || !imgA.complete || !imgA.naturalWidth || (imgB && (!imgB.complete || !imgB.naturalWidth))) return;
      try {
        gl = cv.getContext("webgl2", { alpha: true, antialias: false, premultipliedAlpha: true, powerPreference: "low-power" });
        if (!gl) return;
        const g = gl;
        const copy = program(g, COPY), blur = program(g, BLUR), main = program(g, SHEET);
        const picA = picture(g, imgA), picB = imgB ? picture(g, imgB) : picA;
        g.bindVertexArray(g.createVertexArray());
        g.bindBuffer(g.ARRAY_BUFFER, g.createBuffer());
        g.bufferData(g.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), g.STATIC_DRAW);
        g.enableVertexAttribArray(0);
        g.vertexAttribPointer(0, 2, g.FLOAT, false, 0, 0);
        const quad = () => g.drawArrays(g.TRIANGLE_STRIP, 0, 4);
        const use = (unit: number, t: WebGLTexture | null, where: WebGLUniformLocation | null) => {
          g.activeTexture(g.TEXTURE0 + unit);
          g.bindTexture(g.TEXTURE_2D, t);
          g.uniform1i(where, unit);
        };
        const cover = (where: WebGLUniformLocation | null, ratio: number) => {
          const r = W / H;
          g.uniform2f(where, Math.min(1, r / ratio), Math.min(1, ratio / r));
        };

        // Small, soft copies of the picture: 0 is a spare, 1 is seen through the film, 2 through two layers of it.
        const small = [0, 1, 2].map(() => ({ t: g.createTexture(), f: g.createFramebuffer() }));
        soften = () => {
          const w = W + pad[0] + pad[2], h = H + pad[1] + pad[3], k = SOFT / Math.max(w, h);
          const sw = Math.max(2, Math.round(w * k)), sh = Math.max(2, Math.round(h * k));
          g.viewport(0, 0, sw, sh);
          for (const s of small) {
            g.bindTexture(g.TEXTURE_2D, s.t);
            g.texImage2D(g.TEXTURE_2D, 0, g.RGBA, sw, sh, 0, g.RGBA, g.UNSIGNED_BYTE, null);
            g.texParameteri(g.TEXTURE_2D, g.TEXTURE_MIN_FILTER, g.LINEAR);
            g.texParameteri(g.TEXTURE_2D, g.TEXTURE_WRAP_S, g.CLAMP_TO_EDGE);
            g.texParameteri(g.TEXTURE_2D, g.TEXTURE_WRAP_T, g.CLAMP_TO_EDGE);
            g.bindFramebuffer(g.FRAMEBUFFER, s.f);
            g.framebufferTexture2D(g.FRAMEBUFFER, g.COLOR_ATTACHMENT0, g.TEXTURE_2D, s.t, 0);
          }
          const pass = (from: number, into: number, x: number, y: number) => {
            g.bindFramebuffer(g.FRAMEBUFFER, small[into].f);
            g.useProgram(blur.p);
            use(0, small[from].t, blur.at("uPic"));
            g.uniform2f(blur.at("uStep"), x / sw, y / sh);
            quad();
          };
          g.bindFramebuffer(g.FRAMEBUFFER, small[1].f);
          g.useProgram(copy.p);
          use(0, picA.t, copy.at("uPic"));
          g.uniform2f(copy.at("uBox"), W, H);
          g.uniform4f(copy.at("uPad"), pad[0], pad[1], pad[2], pad[3]);
          g.uniform1f(copy.at("uRadius"), Math.max(corner, 0.01));
          cover(copy.at("uFit"), picA.ratio);
          quad();
          const step = ((W * k) / 200) * live.current.haze * (live.current.ribbed ? RIB_SOFT : 1);
          pass(1, 0, step * 0.85, 0);
          pass(0, 1, 0, step * 0.85);
          pass(1, 0, step * 0.8, 0);
          pass(0, 2, 0, step * 0.8);
          g.bindFramebuffer(g.FRAMEBUFFER, null);
        };

        draw = () => {
          const f = fold(at.x, at.y, loose.x);
          g.viewport(0, 0, cv.width, cv.height);
          g.useProgram(main.p);
          use(0, picA.t, main.at("uAfter"));
          use(1, picB.t, main.at("uBefore"));
          use(2, small[1].t, main.at("uSoft"));
          use(3, small[2].t, main.at("uSofter"));
          cover(main.at("uFitA"), picA.ratio);
          cover(main.at("uFitB"), picB.ratio);
          g.uniform2f(main.at("uBox"), W, H);
          g.uniform4f(main.at("uPad"), pad[0], pad[1], pad[2], pad[3]);
          g.uniform2f(main.at("uAway"), f.nx, f.ny);
          g.uniform1f(main.at("uFold"), f.line);
          g.uniform1f(main.at("uBend"), f.r);
          g.uniform1f(main.at("uRadius"), Math.max(corner, 0.01));
          g.uniform1f(main.at("uPx"), 1 / dpr);
          g.uniform1f(main.at("uPrint"), imgB ? 1 : 0);
          g.uniform1f(main.at("uRib"), live.current.ribbed ? W / RIBS : 0);
          g.uniform3f(main.at("uPaper"), sheet[0], sheet[1], sheet[2]);
          quad();
        };
        soften();
        draw();
        box.setAttribute("data-live", "");
      } catch {
        draw = soften = null; // no pixels or no graphics card: the plain pictures stay
        box.removeAttribute("data-live");
        paint();
      }
      wake();
    };

    /* -- the movement -- */
    const aim = () => {
      if (want === null) return;
      Object.assign(to, place(between(want + (hover && !still.matches && want > 0 && want < 50 ? LIFT : 0), 0, 100)));
    };
    const step = (dt: number) => {
      const w = hold?.on ? HAND : pace;
      for (const [x, v] of [["x", "vx"], ["y", "vy"]] as const) {
        at[v] += (w * w * (to[x] - at[x]) - 2 * w * at[v]) * dt;
        at[x] += at[v] * dt;
      }
      // A quick pull opens the bend a little, then it settles.
      const wide = 1 + Math.min(0.32, Math.hypot(at.vx, at.vy) * 0.1);
      loose.v += (120 * (wide - loose.x) - 13 * loose.v) * dt;
      loose.x += loose.v * dt;
    };
    const tick = (now: number) => {
      frame = 0;
      const pass = last ? Math.min(100, now - last) : 16;
      last = now;
      if (still.matches) {
        Object.assign(at, to, { vx: 0, vy: 0 });
        loose.x = 1;
        loose.v = 0;
      } else {
        for (let left = pass / 1000; left > 0.0001; left -= 1 / 240) step(Math.min(left, 1 / 240));
      }
      at.x = Math.min(0, at.x);
      at.y = Math.max(0, at.y);
      const calm = Math.hypot(at.x - to.x, at.y - to.y) < 0.0004 && Math.hypot(at.vx, at.vy) < 0.003 && Math.abs(loose.x - 1) < 0.002;
      if (calm && !hold?.on) Object.assign(at, to, { vx: 0, vy: 0 });
      paint();
      if (!calm && seen) frame = requestAnimationFrame(tick);
      else last = 0;
    };
    const wake = () => {
      if (!frame && seen && !gone) {
        last = 0;
        frame = requestAnimationFrame(tick);
      }
    };

    const say = (n: number, tell: boolean) => {
      const next = Math.round(n);
      if (tell && next !== Math.round(value)) live.current.onChange?.(next);
      value = n;
      first.current = n;
      knob.setAttribute("aria-valuenow", String(next));
    };
    go.current = (n, how, tell) => {
      introOver = true;
      want = between(n, 0, 100);
      pace = how;
      aim();
      say(want, tell);
      wake();
    };
    redraw.current = () => {
      measure();
      sheet = paperColor();
      const resting = !frame && !hold;
      aim();
      if (resting || still.matches) Object.assign(at, to);
      paint();
    };

    /* -- the hand -- */
    const local = (e: { clientX: number; clientY: number }) => {
      const r = box.getBoundingClientRect();
      const k = r.width / W || 1; // right even when the page scales it
      return { x: (e.clientX - r.left) / k, y: (e.clientY - r.top) / k };
    };
    /** Is this place on the loose part, or close enough to the corner to take hold of it? */
    const onLoose = (p: { x: number; y: number }) => {
      const near = Math.max(52, W * 0.16);
      if (W - p.x < near && p.y < near) return true;
      const f = fold(at.x, at.y);
      const s = p.x * f.nx + p.y * f.ny - f.line;
      if (s > f.r + 16 || f.r < 1) return false;
      const far = s < 0 ? Math.PI * f.r - s : f.r * (Math.PI - Math.asin(Math.min(s / f.r, 1)));
      const x = p.x + f.nx * (far - s), y = p.y + f.ny * (far - s);
      return x > -16 && y > -16 && x < W + 16 && y < H + 16;
    };
    const pull = (x: number, y: number) => {
      let nx = Math.min(0, x), ny = Math.max(0, y);
      // Close to coming off: hold it back along the way it came.
      if (off(nx, ny) > MOST) {
        let lo = 0, hi = 1;
        for (let i = 0; i < 14; i++) {
          const mid = (lo + hi) / 2;
          if (off(nx * mid, ny * mid) > MOST) hi = mid;
          else lo = mid;
        }
        nx *= lo;
        ny *= lo;
      }
      to.x = nx;
      to.y = ny;
      say(off(nx, ny), true);
      wake();
    };
    const down = (e: PointerEvent) => {
      if (hold || !e.isPrimary || (e.pointerType === "mouse" && e.button !== 0)) return;
      const p = local(e);
      const mine = e.pointerType !== "touch" || onLoose(p);
      hold = { id: e.pointerId, x: p.x, y: p.y, ox: at.x * W - p.x, oy: at.y * H - p.y, x0: p.x, y0: p.y, far: 0, from: value, pull: mine, on: false };
      if (mine) try { box.setPointerCapture(e.pointerId); } catch {}
    };
    const move = (e: PointerEvent) => {
      const p = local(e);
      if (hold?.id === e.pointerId) {
        hold.far = Math.max(hold.far, Math.hypot(p.x - hold.x0, p.y - hold.y0));
        if (!hold.pull) return;
        if (!hold.on) {
          if (hold.far < 4) return;
          hold.on = true;
          introOver = true;
          want = null;
          hold.ox = at.x * W - p.x; // no jump when it starts
          hold.oy = at.y * H - p.y;
          box.setAttribute("data-drag", "");
        }
        hold.x = p.x;
        hold.y = p.y;
        pull((p.x + hold.ox) / W, (p.y + hold.oy) / H);
      } else if (e.pointerType === "mouse" && !still.matches) {
        if (hover) return;
        hover = true;
        if (introOver && want !== null) { pace = CALM; aim(); wake(); }
      }
    };
    const up = (e: PointerEvent) => {
      if (hold?.id !== e.pointerId) return;
      // A finger starts out held by the layer on top; taking it over is not letting go.
      if (e.type === "lostpointercapture" && e.target !== box) return;
      const { on, far, from } = hold;
      hold = null;
      box.removeAttribute("data-drag");
      const rest = live.current.home;
      const flip = (n: number) => go.current(n, n > value ? CALM : BACK, true);
      if (!on) {
        if (e.type === "pointerup" && far < 10) flip(value > (rest + OPEN) / 2 ? rest : OPEN);
        return;
      }
      if (live.current.stay) return;
      const next = off(Math.min(0, at.x + at.vx * FLICK), Math.max(0, at.y + at.vy * FLICK));
      flip(next > (from > 70 ? OPEN - TURN : 50) ? Math.max(OPEN, rest) : rest);
    };
    const leave = () => {
      if (!hover) return;
      hover = false;
      if (want !== null && introOver) { pace = CALM; aim(); }
      wake();
    };
    // A finger on the loose part pulls it; anywhere else it scrolls the page.
    const touch = (e: TouchEvent) => {
      if (e.touches.length === 1 && e.cancelable && onLoose(local(e.touches[0]))) e.preventDefault();
    };
    box.addEventListener("pointerdown", down);
    box.addEventListener("pointermove", move);
    box.addEventListener("pointerup", up);
    box.addEventListener("pointercancel", up);
    box.addEventListener("lostpointercapture", up);
    box.addEventListener("pointerleave", leave);
    box.addEventListener("touchstart", touch, { passive: false });

    /* -- the page around it -- */
    const lost = (e: Event) => {
      e.preventDefault();
      draw = soften = null;
      box.removeAttribute("data-live");
      paint();
    };
    const back = () => setRound((n) => n + 1);
    cv.addEventListener("webglcontextlost", lost);
    cv.addEventListener("webglcontextrestored", back);
    imgA.addEventListener("load", begin);
    imgB?.addEventListener("load", begin);

    const size = new ResizeObserver(() => redraw.current());
    size.observe(box);
    const onWindow = () => redraw.current(); // the room beside it can change while it stays the same size
    window.addEventListener("resize", onWindow);
    const theme = new MutationObserver(() => { sheet = paperColor(); if (!frame) paint(); });
    theme.observe(document.documentElement, { attributes: true, attributeFilter: ["class", "style", "data-theme"] });
    let wait: ReturnType<typeof setTimeout> | undefined;
    const onStill = () => {
      if (!introOver && still.matches) go.current(live.current.home, SHOW, false);
      wake();
    };
    still.addEventListener("change", onStill);
    const eye = new IntersectionObserver(([e]) => {
      seen = e.isIntersecting;
      if (!seen) {
        cancelAnimationFrame(frame);
        frame = 0;
        clearTimeout(wait);
        return;
      }
      if (!introOver) {
        if (still.matches) onStill();
        else if (e.intersectionRatio >= 0.35) {
          clearTimeout(wait);
          wait = setTimeout(() => {
            if (!introOver && seen) go.current(live.current.home, SHOW, false);
          }, 450);
        }
      }
      wake();
    }, { threshold: [0, 0.35] });

    measure();
    aim();
    Object.assign(at, to);
    say(value, false);
    paint();
    begin();
    eye.observe(box);

    return () => {
      gone = true;
      cancelAnimationFrame(frame);
      clearTimeout(wait);
      size.disconnect();
      theme.disconnect();
      eye.disconnect();
      window.removeEventListener("resize", onWindow);
      still.removeEventListener("change", onStill);
      imgA.removeEventListener("load", begin);
      imgB?.removeEventListener("load", begin);
      cv.removeEventListener("webglcontextlost", lost);
      cv.removeEventListener("webglcontextrestored", back);
      box.removeEventListener("pointerdown", down);
      box.removeEventListener("pointermove", move);
      box.removeEventListener("pointerup", up);
      box.removeEventListener("pointercancel", up);
      box.removeEventListener("lostpointercapture", up);
      box.removeEventListener("pointerleave", leave);
      box.removeEventListener("touchstart", touch);
      box.removeAttribute("data-live");
      box.removeAttribute("data-drag");
      // Once the canvas has left the page it can give its memory back. (React may also run this twice on the same canvas.)
      const old = gl;
      setTimeout(() => { if (!cv.isConnected) old?.getExtension("WEBGL_lose_context")?.loseContext(); });
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps -- a new picture starts afresh; the rest is read live
  }, [before, after, bare, round]);

  useEffect(() => {
    if (peel !== undefined) go.current(percent(peel, 30), SHOW, false);
  }, [peel]);

  useEffect(() => redraw.current(), [paper, radius, aspectRatio, haze, ribbed]);

  const onKey = (e: React.KeyboardEvent) => {
    const now = Number(key.current?.getAttribute("aria-valuenow") ?? 30);
    const to: Record<string, number> = {
      ArrowRight: now + 5, ArrowUp: now + 5, ArrowLeft: now - 5, ArrowDown: now - 5,
      PageUp: now + 20, PageDown: now - 20, Home: 0, End: 100,
    };
    if (!(e.key in to) || e.altKey || e.ctrlKey || e.metaKey) return;
    e.preventDefault();
    go.current(to[e.key], CALM * 1.4, true);
  };

  const cors = (src: string) => (!bare && elsewhere(src) ? "anonymous" : undefined);

  return (
    <div
      {...rest}
      ref={root}
      className={`ipb ${className}`}
      style={{ aspectRatio, borderRadius: radius, ["--ipb-cut" as string]: cut(start), ["--ipb-frost" as string]: haze, ...style }}
    >
      <style href="impeccable-peel-back" precedence="medium">{CSS}</style>
      {/* eslint-disable @next/next/no-img-element -- plain pictures, so this file works in any React app */}
      <img ref={under} className="ipb-pic" src={after} alt={afterAlt} draggable={false} crossOrigin={cors(after)} onError={() => elsewhere(after) && setBare(true)} />
      <div className="ipb-sheet" aria-hidden={before ? undefined : true}>
        {before ? (
          <img ref={top} className="ipb-pic" src={before} alt={beforeAlt} draggable={false} crossOrigin={cors(before)} onError={() => elsewhere(before) && setBare(true)} />
        ) : (
          <img className="ipb-pic ipb-film" src={after} alt="" draggable={false} crossOrigin={cors(after)} />
        )}
      </div>
      {/* eslint-enable @next/next/no-img-element */}
      <canvas key={`${before} ${after} ${bare} ${round}`} ref={canvas} aria-hidden />
      <span ref={ink} className="ipb-ink" style={{ color: paper }} aria-hidden />
      <div
        ref={key}
        className="ipb-key"
        role="slider"
        tabIndex={0}
        aria-label={label}
        aria-describedby={hint}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={Math.round(start)}
        onKeyDown={onKey}
      />
      <span id={hint} hidden>How much of the before picture is peeled off, in percent. Use the arrow keys.</span>
    </div>
  );
}
