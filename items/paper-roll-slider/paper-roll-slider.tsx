"use client";

/**
 * Paper Roll Slider, from Impeccable.
 *
 * A before and after slider where the "before" picture is a real sheet of paper
 * lying on top of the "after" one. There is no line between them: the sheet
 * rolls up. Pull the roll and the paper lies flat again, push it back and it
 * rolls up, layer over layer, and gets thicker as it goes.
 *
 * The end you hold leads and the other end follows a moment later, so the roll
 * twists a little like paper does. With `springBack` it rolls back up by itself
 * when you let go.
 *
 * Drag it, click anywhere, or use the arrow keys. It draws only while something
 * moves. No packages: one WebGL canvas over two normal pictures. Without WebGL
 * it is a plain before and after slider with a drawn roll.
 */

import { useEffect, useId, useRef, useState, type HTMLAttributes } from "react";

export type PaperRollSliderProps = Omit<HTMLAttributes<HTMLDivElement>, "children" | "onChange"> & {
  /** The picture on the paper. From another domain it needs CORS headers. */
  before: string;
  /** The picture under it. */
  after: string;
  /** Describes the picture on the paper. */
  beforeAlt?: string;
  /** Describes the picture under it. */
  afterAlt?: string;
  /** How much of the paper lies flat at first, from 0 to 100. With springBack it also returns here. */
  defaultPosition?: number;
  /** Set it to move the roll from your own code. It glides there. */
  position?: number;
  /** Let go and the paper rolls back to where it started. */
  springBack?: boolean;
  /** Show the roll moving once, the first time it is seen. */
  intro?: boolean;
  /** Shape of the picture, like "3 / 2". Both pictures fill it, cropped to fit. */
  aspectRatio?: string;
  /** Corners. Any CSS length or token. */
  radius?: string;
  /** Color of the back of the paper. Any CSS color, var(--…) too. */
  paper?: string;
  /** How thick the roll is, from 0.6 to 1.6. */
  curl?: number;
  /** The two small labels. Pass "" to hide one. */
  beforeLabel?: string;
  afterLabel?: string;
  /** Name of the slider for screen readers. */
  label?: string;
  /** Runs with the new position, 0 to 100, while it is dragged or moved with the keys. */
  onChange?: (position: number) => void;
};

/* ---------- tuning (the design: keep as written) ---------- */

const CORE = 0.022; // radius of the hole in the middle of the roll, as a share of the width
const CORE_PX: [number, number] = [11, 24]; // and its limits
const FULL = 2.4; // the whole sheet rolled up is this many times thicker than the hole
const LIP = 2.1; // at 100 this much of the edge (in core radii) still curls up, so there is always something to grab
const HANG = 0.35; // at 0 the roll hangs over the left side by this share of its radius
const CONE = 0.32; // the end near you is this much thicker than the far end
const VIEW = 0.36; // how far you look into the near end of the roll

const LEAD = 21; // how quickly the end you hold follows your hand
const TRAIL = 11; // and the other end
const GLIDE = 7.5; // a click or an arrow key: the roll goes there calmly
const SHOW = 3.6; // your own code or the intro: slower still
const TWIST = 0.13; // the two ends are never further apart than this share of the width
const SNAP = 9.5; // rolling back up after you let go
const SNAP_REST = 0.6; // below 1 it runs a little too far and settles
const INTRO_FROM = 100;
const INTRO_PAST = 0.62; // the intro rolls past its resting place, to this share of it, then opens again
const INTRO_TURN_MS = 1500;

const MAX_PIXELS = 5_000_000; // a very large slider draws a little softer instead
const MAX_PICTURE = 2048;
const COLS = 420, ROWS = 20; // the sheet is a net of this many pieces

const CSS = `
:where(.ipr) { width: 100%; }
.ipr { position: relative; isolation: isolate; touch-action: pan-y; cursor: grab; user-select: none; -webkit-user-select: none; -webkit-touch-callout: none; -webkit-tap-highlight-color: transparent; }
.ipr[data-drag] { cursor: grabbing; }
.ipr-pic { position: absolute; inset: 0; width: 100%; height: 100%; max-width: none; object-fit: cover; display: block; border-radius: inherit; pointer-events: none; }
.ipr-top { clip-path: inset(0 calc(100% - var(--ipr-x)) 0 0); }
.ipr-tube { position: absolute; top: 0; bottom: 0; left: var(--ipr-x); width: 44px; margin-left: -22px; border-radius: 6px; pointer-events: none; background: linear-gradient(to right, rgb(0 0 0 / .14), rgb(255 255 255 / .35) 34%, rgb(0 0 0 / .05) 62%, rgb(0 0 0 / .34)), var(--ipr-paper); box-shadow: 10px 4px 22px rgb(0 0 0 / .34); }
.ipr canvas { position: absolute; display: block; pointer-events: none; opacity: 0; }
.ipr[data-live] canvas { opacity: 1; }
.ipr[data-live] .ipr-top, .ipr[data-live] .ipr-under, .ipr[data-live] .ipr-tube { visibility: hidden; }
.ipr-tag { position: absolute; bottom: 12px; max-width: 40%; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; padding: 5px 10px; border-radius: 999px; font-size: 12px; line-height: 16px; font-weight: 500; letter-spacing: .01em; color: #fff; background: rgb(20 20 22 / .62); -webkit-backdrop-filter: blur(8px); backdrop-filter: blur(8px); pointer-events: none; transition: opacity .45s cubic-bezier(.22, 1, .36, 1); }
.ipr-tag[data-off] { opacity: 0; transition: opacity .16s ease-in; }
.ipr-tag-a { left: 12px; }
.ipr-tag-b { right: 12px; }
.ipr-key { position: absolute; inset: 0; border-radius: inherit; outline: none; }
.ipr-key:focus-visible { box-shadow: 0 0 0 2px var(--background, var(--bg, #fff)), 0 0 0 4px var(--ring, currentColor); }
.ipr-ink { display: none; }
@media (prefers-reduced-motion: reduce) { .ipr-tag, .ipr-tag[data-off] { transition: none; } }`;

/* ---------- the graphics card part ---------- */

// Shared by both programs: where the sheet leaves the ground at height v, and how thick the roll is there.
const SHAPE = `#version 300 es
precision highp float;
uniform vec2 uBox;    // the picture, px
uniform vec4 uPad;    // room around it on the canvas: left, top, right, bottom
uniform vec2 uEnds;   // where the sheet starts to roll, at its far end and its near end, px
uniform vec2 uRoll;   // radius of the hole, and how much each turn adds
const float PI = 3.14159265;
const float VIEW = ${VIEW.toFixed(3)};
float lift(float v) { return mix(uEnds.x, uEnds.y, v); }
float cone(float v) { return 1.0 + ${CONE.toFixed(3)} * (v - 0.5); }
float full(float v) { return cone(v) * sqrt(uRoll.x * uRoll.x + uRoll.y * max(uBox.x - lift(v), 0.0) / PI); }
`;

const PAPER_VERT = `${SHAPE}
in vec2 a;
out vec2 vAt;      // place on the sheet, px
out vec3 vUp;      // which way the printed side faces
out float vTurn;   // how far round the roll, in radians
out float vHigh;
void main() {
  float s = a.x * uBox.x, y = a.y * uBox.y;
  float d = lift(a.y), k = cone(a.y);
  vec3 p = vec3(s, y, 0.0);
  vUp = vec3(0.0, 0.0, 1.0);
  vTurn = 0.0;
  if (s > d) {
    // Paper rolled round itself: each turn lies inside the one before, so the radius shrinks along the sheet.
    float r0 = uRoll.x, t = uRoll.y, left = uBox.x - d;
    float R = sqrt(r0 * r0 + t * left / PI);
    float r = sqrt(max(r0 * r0 + t * (uBox.x - s) / PI, 0.0));
    float turn = 2.0 * PI / t * (R - r) / k;
    // The first bit bends softly, as a thick sheet does.
    p.x = d + k * r * sin(turn);
    p.z = k * (R - r * cos(turn));
    vUp = vec3(-sin(turn), 0.0, cos(turn));
    vTurn = turn;
  }
  vAt = vec2(s, y);
  vHigh = p.z;
  vec2 q = vec2(p.x, p.y - VIEW * p.z) + uPad.xy;
  vec2 size = uBox + uPad.xy + uPad.zw;
  gl_Position = vec4(q.x / size.x * 2.0 - 1.0, 1.0 - q.y / size.y * 2.0, 0.9 - p.z / uBox.x * 1.8, 1.0);
}`;

const PAPER_FRAG = `${SHAPE}
uniform sampler2D uPic;
uniform vec2 uFit;
uniform vec3 uPaper;
uniform float uRadius;
in vec2 vAt;
in vec3 vUp;
in float vTurn;
in float vHigh;
out vec4 color;

float hash(vec2 p) { p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
float soft(vec2 p) {
  vec2 i = floor(p), f = fract(p);
  f = f * f * (3.0 - 2.0 * f);
  return mix(mix(hash(i), hash(i + vec2(1, 0)), f.x), mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), f.x), f.y);
}

void main() {
  // The inner turns can only be seen through the near end of the roll. Everywhere else there is no need to draw them.
  float mouth = 2.0 * full(vAt.y / uBox.y) * VIEW + 3.0;
  if (vTurn > PI * 1.6 && vAt.y < uBox.y - mouth) discard;

  vec2 h = uBox * 0.5, c = abs(vAt - h) - h + uRadius;
  float sd = length(max(c, 0.0)) + min(max(c.x, c.y), 0.0) - uRadius;
  float a = clamp(0.5 - sd / max(fwidth(sd), 0.001), 0.0, 1.0);
  if (a < 0.01) discard;

  float v = vAt.y / uBox.y, d = lift(v), R = full(v);
  float rolled = uBox.x - d;                       // px of paper in the roll
  float over = smoothstep(1.6 * R, 4.2 * R, rolled); // 1 once the roll closes over itself
  float bent = smoothstep(0.0, 0.5, vTurn);
  vec2 uv = (vAt / uBox - 0.5) * uFit + 0.5;
  vec3 up = normalize(vUp);
  vec3 c3;

  // Light from the top left. A flat sheet gets exactly 1, so the picture keeps its own colors.
  vec3 sun = normalize(vec3(-0.62, 0.0, 0.8));
  bool front = gl_FrontFacing && !(vTurn > 1.2 && up.z < 0.16); // a clean outline, without specks of the inside
  if (front) {
    c3 = texture(uPic, uv).rgb;
    float light = dot(up, sun) / sun.z;
    c3 *= mix(1.0, 0.46 + 0.54 * clamp(light, -0.4, 1.07), bent);
  } else {
    up = -up;
    // The back: bare paper with a little fiber, and the print showing through from the other side.
    float fiber = soft(vAt * vec2(0.9, 0.16)) * 0.5 + soft(vAt * 0.42) * 0.3 + hash(floor(vAt * 1.5)) * 0.2;
    vec3 ink = textureLod(uPic, uv, 2.2).rgb;
    c3 = uPaper * (0.965 + 0.06 * fiber) * mix(vec3(1.0), ink, 0.13);
    up.x += (soft(vAt * vec2(0.012, 0.008) + 7.0) - 0.5) * 0.16; // never a perfect tube
    float light = dot(up, sun) / sun.z;
    float shine = pow(clamp(dot(normalize(up), normalize(vec3(-0.34, 0.0, 0.94))), 0.0, 1.0), 26.0);
    c3 *= 0.5 + 0.47 * clamp(light, -0.55, 1.1) + 0.05 * shine;
    c3 += uPaper * 0.07 * smoothstep(0.55, 1.0, up.x); // light coming back up from the picture beside it
  }

  // Inside the roll it gets darker the deeper you look.
  float deep = min(uBox.y - vAt.y, vAt.y);
  float inside = smoothstep(PI * 1.35, PI * 1.75, vTurn);
  float well = front ? smoothstep(0.6, 2.2, vTurn) * over : inside;
  c3 *= mix(1.0, mix(0.3, 0.84, exp(-deep / (R * 0.75))), max(well, inside));

  // The roll's own shade on the flat paper in front of it, and under it.
  float gap = (d - R) - vAt.x;
  float near = gap > 0.0 ? exp(-gap / (R * 0.55)) * 0.3 : 0.3 + 0.38 * smoothstep(0.0, R, -gap);
  c3 *= 1.0 - near * over * (1.0 - bent);

  // The cut edge of the sheet catches the light, so the turns read one by one.
  float cut = 1.0 - smoothstep(0.35, 1.15, abs(sd + 0.55));
  c3 = mix(c3, uPaper * mix(0.98, 0.7, inside), cut * smoothstep(0.25, 1.1, vTurn) * 0.85);

  color = vec4(min(c3, 1.0) * a, a);
}`;

const UNDER_VERT = `#version 300 es
in vec2 a;
out vec2 vUv;
void main() { vUv = a; gl_Position = vec4(a.x * 2.0 - 1.0, 1.0 - a.y * 2.0, 0.99, 1.0); }`;

const UNDER_FRAG = `${SHAPE}
uniform sampler2D uPic;
uniform vec2 uFit;
uniform float uRadius;
in vec2 vUv;
out vec4 color;
void main() {
  vec2 p = vUv * (uBox + uPad.xy + uPad.zw) - uPad.xy;
  vec2 h = uBox * 0.5, c = abs(p - h) - h + uRadius;
  float sd = length(max(c, 0.0)) + min(max(c.x, c.y), 0.0) - uRadius;
  float soft = max(fwidth(sd), 0.001);
  // Under the flat paper it ends a hair earlier, so no line of it shows along the paper's edge.
  float a = clamp(0.5 - sd / soft - step(p.x, lift(clamp(p.y / uBox.y, 0.0, 1.0)) - 2.0), 0.0, 1.0);
  vec4 pic = texture(uPic, (p / uBox - 0.5) * uFit + 0.5) * a;

  pic.rgb += pic.a * 0.09 * (1.0 - smoothstep(0.2, 1.3, abs(sd + 0.7))); // a hairline of light, so a dark picture keeps its edge on a dark page

  // The shadow of the roll falls to the right and a little down.
  float v = clamp((p.y - 6.0) / uBox.y, 0.0, 1.0), d = lift(v), R = full(v);
  float turn = min((uBox.x - d) / R, PI);
  float high = R * (1.0 - cos(turn)) * 0.5;      // half the height of the roll, or of the curled edge
  float x = p.x - d;
  float core = 1.0 - smoothstep(high * 0.7, high * 2.3 + 1.0, abs(x - high * 0.55));
  float wide = 1.0 - smoothstep(0.0, high * 4.6 + 1.0, abs(x - high * 1.0));
  float ends = smoothstep(-0.2 * high - 1.0, high * 1.1 + 1.0, p.y) * (1.0 - smoothstep(-0.35 * high, high * 0.75 + 1.0, p.y - uBox.y));
  float shade = clamp((core * 0.5 + wide * wide * 0.17) * ends, 0.0, 1.0);
  // On the picture it is a real shadow; beside it, where the roll hangs over, only a hint.
  color = vec4(pic.rgb * (1.0 - shade), pic.a) + vec4(0.0, 0.0, 0.0, shade * 0.4) * (1.0 - pic.a);
}`;

type Uniforms = Record<string, WebGLUniformLocation | null>;

function program(gl: WebGL2RenderingContext, vert: string, frag: string) {
  const p = gl.createProgram()!;
  for (const [type, text] of [[gl.VERTEX_SHADER, vert], [gl.FRAGMENT_SHADER, frag]] as const) {
    const s = gl.createShader(type)!;
    gl.shaderSource(s, text);
    gl.compileShader(s);
    gl.attachShader(p, s);
    gl.deleteShader(s);
  }
  gl.bindAttribLocation(p, 0, "a");
  gl.linkProgram(p);
  if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(p) ?? "link failed");
  const at: Uniforms = {};
  for (const name of ["uBox", "uPad", "uEnds", "uRoll", "uPic", "uFit", "uPaper", "uRadius"]) at[name] = gl.getUniformLocation(p, name);
  return { p, at };
}

/** A picture as a texture. Throws when another site does not let its pixels be read. */
function texture(gl: WebGL2RenderingContext, img: HTMLImageElement, under: string | null) {
  const nw = img.naturalWidth || 1200, nh = img.naturalHeight || 800;
  const k = Math.min(1, MAX_PICTURE / Math.max(nw, nh));
  const c = document.createElement("canvas");
  c.width = Math.max(1, Math.round(nw * k));
  c.height = Math.max(1, Math.round(nh * k));
  const g = c.getContext("2d")!;
  if (under) {
    g.fillStyle = under; // a see-through picture is still printed on paper
    g.fillRect(0, 0, c.width, c.height);
  }
  g.drawImage(img, 0, 0, c.width, c.height);
  const t = gl.createTexture();
  gl.bindTexture(gl.TEXTURE_2D, t);
  gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, c);
  gl.generateMipmap(gl.TEXTURE_2D);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  const sharp = gl.getExtension("EXT_texture_filter_anisotropic");
  if (sharp) gl.texParameteri(gl.TEXTURE_2D, sharp.TEXTURE_MAX_ANISOTROPY_EXT, 4);
  return { t, ratio: nw / nh };
}

const between = (n: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, n));
const percent = (n: number | undefined, or: number) => (typeof n === "number" && Number.isFinite(n) ? between(n, 0, 100) : or);
const elsewhere = (src: string) => /^(https?:)?\/\//.test(src);

type Mode = "hold" | "glide" | "show" | "snap";

export function PaperRollSlider({
  before,
  after,
  beforeAlt = "Before",
  afterAlt = "After",
  defaultPosition = 50,
  position,
  springBack = false,
  intro = true,
  aspectRatio = "3 / 2",
  radius = "var(--radius-2xl, 1rem)",
  paper = "#f3f2ee",
  curl = 1,
  beforeLabel = "Before",
  afterLabel = "After",
  label = "Compare before and after",
  onChange,
  className = "",
  style,
  ...rest
}: PaperRollSliderProps) {
  const root = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const under = useRef<HTMLImageElement>(null);
  const top = useRef<HTMLImageElement>(null);
  const ink = useRef<HTMLSpanElement>(null);
  const tagA = useRef<HTMLSpanElement>(null);
  const tagB = useRef<HTMLSpanElement>(null);
  const key = useRef<HTMLDivElement>(null);
  const hint = useId();

  const home = percent(position, percent(defaultPosition, 50));
  const thick = Number.isFinite(curl) ? between(curl, 0.6, 1.6) : 1;
  const first = useRef(intro && position === undefined ? INTRO_FROM : home);
  const [bare, setBare] = useState(false); // a picture that only loads without asking for its pixels
  const [round, setRound] = useState(0); // a new canvas after the graphics card lost the old one

  const live = useRef({ springBack, home, onChange, thick });
  useEffect(() => {
    live.current = { springBack, home, onChange, thick };
  });

  // What the effect below hands to the rest of the component.
  const go = useRef<(to: number, mode: Mode) => void>(() => {});
  const redraw = useRef<() => void>(() => {});

  useEffect(() => {
    const box = root.current!, cv = canvas.current!, imgA = top.current!, imgB = under.current!, knob = key.current!;
    const still = window.matchMedia("(prefers-reduced-motion: reduce)");
    let W = 1, H = 1, core = 12, turnAdds = 1, corner = 0, dpr = 1;
    let pad = [0, 0, 0, 0];
    let seen = false, frame = 0, last = 0, gone = false;
    let to = first.current / 100;
    let mode: Mode = "show";
    let introAt = -1; // ms into the intro, or -1
    let introOver = !(intro && position === undefined) || first.current !== INTRO_FROM;
    // Each end of the roll moves on its own: place and speed, in shares of the way.
    const far = { x: to, v: 0 }, near = { x: to, v: 0 };
    const puff = { x: 1, v: 0 }; // how loosely it is rolled
    let hover = false;
    let hold: { id: number; off: number; y: number; since: number; x0: number; y0: number; on: boolean } | null = null;

    /* -- the drawing -- */
    let gl: WebGL2RenderingContext | null = null;
    let draw: (() => void) | null = null;
    const lip = () => core * LIP;
    const radiusAt = (d: number) => Math.sqrt(core * core + (turnAdds * Math.max(0, W - d)) / Math.PI);
    const lowest = () => -radiusAt(0) * HANG;
    const px = (x: number) => lowest() + x * (W - lip() - lowest());

    const measure = () => {
      W = Math.max(1, box.clientWidth);
      H = Math.max(1, box.clientHeight);
      core = between(W * CORE, CORE_PX[0], CORE_PX[1]) * live.current.thick;
      core = Math.min(core, W / 12);
      turnAdds = (Math.PI * (FULL * FULL - 1) * core * core) / W;
      corner = Math.min(parseFloat(getComputedStyle(imgA).borderTopLeftRadius) || 0, W / 2, H / 2);
      const big = core * FULL * 1.25;
      pad = [Math.ceil(big * 1.6), Math.ceil(big * 2 * VIEW + 6), 0, Math.ceil(big * 0.9)];
      const w = W + pad[0] + pad[2], h = H + pad[1] + pad[3];
      dpr = Math.min(window.devicePixelRatio || 1, 2, Math.sqrt(MAX_PIXELS / (w * h)));
      cv.style.cssText = `left:${-pad[0]}px;top:${-pad[1]}px;width:${w}px;height:${h}px`;
      const cw = Math.max(1, Math.round(w * dpr)), ch = Math.max(1, Math.round(h * dpr));
      if (cv.width !== cw) cv.width = cw;
      if (cv.height !== ch) cv.height = ch;
    };

    /** Any CSS color, read from the page, as three numbers. */
    const pen = document.createElement("canvas").getContext("2d", { willReadFrequently: true });
    const paperColor = () => {
      if (!pen) return [0.95, 0.95, 0.93];
      pen.canvas.width = pen.canvas.height = 1; // also clears it
      pen.fillStyle = "#f3f2ee";
      pen.fillStyle = getComputedStyle(ink.current!).color;
      pen.fillRect(0, 0, 1, 1);
      const [r, g, b] = pen.getImageData(0, 0, 1, 1).data;
      return [r / 255, g / 255, b / 255];
    };
    let sheet = paperColor();

    const place = () => {
      const a = px(far.x), b = px(near.x), mid = (a + b) / 2, R = radiusAt(mid) * puff.x;
      box.style.setProperty("--ipr-x", `${between(mid, 0, W)}px`);
      // A label leaves before the roll reaches it.
      const hide = (el: HTMLElement | null, off: boolean) => el?.toggleAttribute("data-off", off);
      if (tagA.current) hide(tagA.current, b - R < tagA.current.offsetLeft + tagA.current.offsetWidth + 6);
      if (tagB.current) hide(tagB.current, b + (to > 0.97 ? 0 : R) > tagB.current.offsetLeft - 6);
      draw?.();
    };

    const start = () => {
      if (gone || draw || bare || !imgA.complete || !imgB.complete || !imgA.naturalWidth || !imgB.naturalWidth) return;
      try {
        gl = cv.getContext("webgl2", { alpha: true, antialias: true, premultipliedAlpha: true, powerPreference: "low-power" });
        if (!gl) return;
        const g = gl;
        const one = program(g, PAPER_VERT, PAPER_FRAG), two = program(g, UNDER_VERT, UNDER_FRAG);
        const picA = texture(g, imgA, getComputedStyle(ink.current!).color), picB = texture(g, imgB, null);

        // The sheet, as a net.
        const net = new Float32Array((COLS + 1) * (ROWS + 1) * 2);
        for (let y = 0, i = 0; y <= ROWS; y++) for (let x = 0; x <= COLS; x++) { net[i++] = x / COLS; net[i++] = y / ROWS; }
        const order = new Uint16Array(COLS * ROWS * 6);
        for (let x = 0, i = 0; x < COLS; x++) for (let y = 0; y < ROWS; y++) {
          const a = y * (COLS + 1) + x, b = a + COLS + 1;
          order.set([a, b, a + 1, a + 1, b, b + 1], i);
          i += 6;
        }
        const make = (data: Float32Array) => {
          const v = g.createVertexArray();
          g.bindVertexArray(v);
          g.bindBuffer(g.ARRAY_BUFFER, g.createBuffer());
          g.bufferData(g.ARRAY_BUFFER, data, g.STATIC_DRAW);
          g.enableVertexAttribArray(0);
          g.vertexAttribPointer(0, 2, g.FLOAT, false, 0, 0);
          return v;
        };
        const flat = make(new Float32Array([0, 0, 0, 1, 1, 0, 1, 1]));
        const mesh = make(net);
        g.bindBuffer(g.ELEMENT_ARRAY_BUFFER, g.createBuffer());
        g.bufferData(g.ELEMENT_ARRAY_BUFFER, order, g.STATIC_DRAW);
        g.enable(g.BLEND);
        g.blendFunc(g.ONE, g.ONE_MINUS_SRC_ALPHA);
        g.depthFunc(g.LEQUAL);

        const set = (at: Uniforms, pic: { t: WebGLTexture | null; ratio: number }) => {
          const r = W / H;
          g.uniform2f(at.uBox, W, H);
          g.uniform4f(at.uPad, pad[0], pad[1], pad[2], pad[3]);
          g.uniform2f(at.uEnds, px(far.x), px(near.x));
          g.uniform2f(at.uRoll, core * puff.x, turnAdds * puff.x * puff.x);
          g.uniform1f(at.uRadius, Math.max(corner, 0.01));
          g.uniform2f(at.uFit, Math.min(1, r / pic.ratio), Math.min(1, pic.ratio / r));
          g.bindTexture(g.TEXTURE_2D, pic.t);
          g.uniform1i(at.uPic, 0);
        };
        draw = () => {
          g.viewport(0, 0, cv.width, cv.height);
          g.clearColor(0, 0, 0, 0);
          g.clear(g.COLOR_BUFFER_BIT | g.DEPTH_BUFFER_BIT);
          g.disable(g.DEPTH_TEST);
          g.useProgram(two.p);
          set(two.at, picB);
          g.bindVertexArray(flat);
          g.drawArrays(g.TRIANGLE_STRIP, 0, 4);
          g.enable(g.DEPTH_TEST);
          g.useProgram(one.p);
          set(one.at, picA);
          g.uniform3f(one.at.uPaper, sheet[0], sheet[1], sheet[2]);
          g.bindVertexArray(mesh);
          g.drawElements(g.TRIANGLES, order.length, g.UNSIGNED_SHORT, 0);
        };
        draw();
        box.setAttribute("data-live", "");
      } catch {
        draw = null; // no pixels or no graphics card: the plain pictures stay
        box.removeAttribute("data-live");
      }
      wake();
    };

    /* -- the movement -- */
    const spring = (s: { x: number; v: number }, goal: number, w: number, z: number, dt: number) => {
      s.v += (w * w * (goal - s.x) - 2 * z * w * s.v) * dt;
      s.x += s.v * dt;
    };

    const step = (dt: number, now: number) => {
      let lead = GLIDE, trail = GLIDE * 0.72, rest = 1;
      if (mode === "show") { lead = SHOW * 1.12; trail = SHOW; }
      if (mode === "snap") { lead = SNAP * 1.12; trail = SNAP * 0.9; rest = SNAP_REST; }
      let grab = 0; // the far end leads, unless your hand is nearer the other one
      if (hold?.on) {
        // The first moments after a press far from the roll are calm, then it is in your hand.
        const grip = between((now - hold.since) / 420, 0, 1);
        lead = GLIDE + (LEAD - GLIDE) * grip * grip;
        trail = GLIDE * 0.72 + (TRAIL - GLIDE * 0.72) * grip * grip;
        grab = hold.y;
      }
      spring(far, to, lead + (trail - lead) * grab, rest, dt);
      spring(near, to, trail + (lead - trail) * grab, rest, dt);
      const twist = near.x - far.x;
      if (Math.abs(twist) > TWIST) {
        const fix = (twist - Math.sign(twist) * TWIST) / 2;
        near.x -= fix;
        far.x += fix;
      }
      for (const end of [far, near]) {
        // Nowhere left to go: it bumps softly.
        if (end.x < 0) { end.x = 0; end.v = Math.abs(end.v) * 0.22; }
        if (end.x > 1) { end.x = 1; end.v = -Math.abs(end.v) * 0.22; }
      }
      spring(puff, 1 + (hold?.on ? -0.05 : hover ? 0.07 : 0), 11, 0.42, dt);
    };

    const tick = (now: number) => {
      frame = 0;
      const pass = last ? Math.min(100, now - last) : 16;
      last = now;
      if (introAt >= 0) {
        introAt += pass;
        const rest = live.current.home / 100;
        if (introAt < INTRO_TURN_MS) to = rest * INTRO_PAST;
        else { to = rest; introAt = -1; introOver = true; say(false); }
      }
      if (still.matches) {
        far.x = near.x = to;
        far.v = near.v = puff.v = 0;
        puff.x = 1;
      } else {
        for (let left = pass / 1000; left > 0.0001; left -= 1 / 240) step(Math.min(left, 1 / 240), now);
      }
      place();
      const aim = 1 + (hold?.on ? -0.05 : hover ? 0.07 : 0);
      const calm = (s: { x: number; v: number }, goal: number, k: number) => Math.abs(s.x - goal) < k && Math.abs(s.v) < k * 8;
      const done = calm(far, to, 0.0002) && calm(near, to, 0.0002) && (still.matches || calm(puff, aim, 0.0008)) && introAt < 0;
      if (!done && seen) frame = requestAnimationFrame(tick);
      else last = 0;
    };
    const wake = () => {
      if (!frame && seen && !gone) {
        last = 0;
        frame = requestAnimationFrame(tick);
      }
    };

    const say = (tell: boolean) => {
      const n = Math.round(to * 100);
      knob.setAttribute("aria-valuenow", String(n));
      first.current = n;
      if (tell) live.current.onChange?.(n);
    };
    go.current = (n, how) => {
      introAt = -1;
      introOver = true;
      to = between(n, 0, 100) / 100;
      mode = how;
      say(how !== "show");
      wake();
    };
    redraw.current = () => {
      measure();
      sheet = paperColor();
      place();
      wake();
    };

    /* -- the hand -- */
    const local = (e: PointerEvent) => {
      const r = box.getBoundingClientRect();
      const k = r.width / W || 1; // right even when the page scales it
      return { x: (e.clientX - r.left) / k, y: (e.clientY - r.top) / k };
    };
    const share = (x: number) => between((x - lowest()) / (W - lip() - lowest()), 0, 1);
    const pull = (x: number) => {
      const was = Math.round(to * 100);
      to = share(x);
      say(Math.round(to * 100) !== was);
      wake();
    };
    const down = (e: PointerEvent) => {
      if (hold || (e.pointerType === "mouse" && e.button !== 0)) return;
      const p = local(e), d = px(far.x + (near.x - far.x) * between(p.y / H, 0, 1));
      const onRoll = Math.abs(p.x - d) < radiusAt(d) + 14;
      hold = { id: e.pointerId, off: onRoll ? p.x - d : 0, y: between(p.y / H, 0, 1), since: performance.now() - (onRoll ? 420 : 0), x0: p.x, y0: p.y, on: false };
      // A finger may only be scrolling the page: wait until it moves sideways or taps.
      if (e.pointerType !== "touch") grip(p.x);
    };
    const grip = (x: number) => {
      if (!hold) return;
      hold.on = true;
      introAt = -1;
      introOver = true;
      mode = "hold";
      try { box.setPointerCapture(hold.id); } catch {}
      box.setAttribute("data-drag", "");
      pull(x - hold.off);
    };
    const move = (e: PointerEvent) => {
      const p = local(e);
      if (hold?.id === e.pointerId) {
        if (!hold.on) {
          if (Math.abs(p.x - hold.x0) < 6) return;
          hold.off += p.x - hold.x0; // no jump when it starts
          if (!hold.off || Math.abs(hold.x0 - px(far.x)) > radiusAt(px(far.x)) + 14) hold.off = 0;
          hold.since = performance.now() - (hold.off ? 420 : 0);
          grip(p.x);
        } else {
          hold.y = between(p.y / H, 0, 1);
          pull(p.x - hold.off);
        }
      } else if (e.pointerType === "mouse") {
        const d = px(far.x + (near.x - far.x) * between(p.y / H, 0, 1));
        const over = Math.abs(p.x - d) < radiusAt(d) + 8;
        if (over !== hover) { hover = over; wake(); }
      }
    };
    const up = (e: PointerEvent) => {
      if (hold?.id !== e.pointerId) return;
      // A finger starts out held by the layer on top; taking it over is not letting go.
      if (e.type === "lostpointercapture" && e.target !== box) return;
      const tapped = !hold.on && e.type === "pointerup";
      const held = hold.on;
      hold = null;
      box.removeAttribute("data-drag");
      if (tapped) go.current(share(local(e).x) * 100, "glide");
      if (!held && !tapped) return;
      puff.v += 0.9; // it loosens a little as you let go
      if (held && live.current.springBack) go.current(live.current.home, "snap");
      wake();
    };
    const leave = () => { if (hover) { hover = false; wake(); } };
    box.addEventListener("pointerdown", down);
    box.addEventListener("pointermove", move);
    box.addEventListener("pointerup", up);
    box.addEventListener("pointercancel", up);
    box.addEventListener("lostpointercapture", up);
    box.addEventListener("pointerleave", leave);

    /* -- the page around it -- */
    const lost = (e: Event) => {
      e.preventDefault();
      draw = null;
      box.removeAttribute("data-live");
    };
    const back = () => setRound((n) => n + 1);
    cv.addEventListener("webglcontextlost", lost);
    cv.addEventListener("webglcontextrestored", back);
    imgA.addEventListener("load", start);
    imgB.addEventListener("load", start);

    const size = new ResizeObserver(() => { measure(); place(); });
    size.observe(box);
    const theme = new MutationObserver(() => { sheet = paperColor(); place(); });
    theme.observe(document.documentElement, { attributes: true, attributeFilter: ["class", "style", "data-theme"] });
    const onStill = () => {
      if (still.matches && !introOver) { introAt = -1; introOver = true; to = live.current.home / 100; say(false); }
      wake();
    };
    still.addEventListener("change", onStill);
    let wait: ReturnType<typeof setTimeout> | undefined;
    const eye = new IntersectionObserver(([e]) => {
      seen = e.isIntersecting;
      if (!seen) {
        cancelAnimationFrame(frame);
        frame = 0;
        clearTimeout(wait);
        return;
      }
      if (!introOver && introAt < 0) {
        if (still.matches) onStill();
        else if (e.intersectionRatio >= 0.35) {
          clearTimeout(wait);
          wait = setTimeout(() => {
            if (introOver || !seen) return;
            introAt = 0;
            mode = "show";
            wake();
          }, 500);
        }
      }
      wake();
    }, { threshold: [0, 0.35] });

    measure();
    if (introOver) say(false);
    place();
    start();
    eye.observe(box);

    return () => {
      gone = true;
      cancelAnimationFrame(frame);
      clearTimeout(wait);
      size.disconnect();
      theme.disconnect();
      eye.disconnect();
      still.removeEventListener("change", onStill);
      imgA.removeEventListener("load", start);
      imgB.removeEventListener("load", start);
      cv.removeEventListener("webglcontextlost", lost);
      cv.removeEventListener("webglcontextrestored", back);
      box.removeEventListener("pointerdown", down);
      box.removeEventListener("pointermove", move);
      box.removeEventListener("pointerup", up);
      box.removeEventListener("pointercancel", up);
      box.removeEventListener("lostpointercapture", up);
      box.removeEventListener("pointerleave", leave);
      box.removeAttribute("data-live");
      box.removeAttribute("data-drag");
      // A new canvas comes with every run, so the old one can give its memory back.
      gl?.getExtension("WEBGL_lose_context")?.loseContext();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps -- a new pair of pictures starts afresh; the rest is read live
  }, [before, after, bare, round]);

  useEffect(() => {
    if (position !== undefined) go.current(percent(position, 50), "show");
  }, [position]);

  useEffect(() => redraw.current(), [paper, radius, aspectRatio, thick]);

  const onKey = (e: React.KeyboardEvent) => {
    const now = Number(key.current?.getAttribute("aria-valuenow") ?? 50);
    const to: Record<string, number> = {
      ArrowRight: now + 5, ArrowUp: now + 5, ArrowLeft: now - 5, ArrowDown: now - 5,
      PageUp: now + 20, PageDown: now - 20, Home: 0, End: 100,
    };
    if (!(e.key in to) || e.altKey || e.ctrlKey || e.metaKey) return;
    e.preventDefault();
    go.current(to[e.key], "glide");
  };

  return (
    <div
      {...rest}
      ref={root}
      className={`ipr ${className}`}
      style={{ aspectRatio, borderRadius: radius, ["--ipr-x" as string]: `${first.current}%`, ["--ipr-paper" as string]: paper, ...style }}
    >
      <style href="impeccable-paper-roll-slider" precedence="medium">{CSS}</style>
      {/* eslint-disable @next/next/no-img-element -- plain pictures, so this file works in any React app */}
      <img ref={under} className="ipr-pic ipr-under" src={after} alt={afterAlt} draggable={false} crossOrigin={!bare && elsewhere(after) ? "anonymous" : undefined} onError={() => elsewhere(after) && setBare(true)} />
      <img ref={top} className="ipr-pic ipr-top" src={before} alt={beforeAlt} draggable={false} crossOrigin={!bare && elsewhere(before) ? "anonymous" : undefined} onError={() => elsewhere(before) && setBare(true)} />
      {/* eslint-enable @next/next/no-img-element */}
      <div className="ipr-tube" aria-hidden />
      <canvas key={`${before} ${after} ${bare} ${round}`} ref={canvas} aria-hidden />
      <span ref={ink} className="ipr-ink" style={{ color: paper }} aria-hidden />
      {beforeLabel ? <span ref={tagA} className="ipr-tag ipr-tag-a" aria-hidden>{beforeLabel}</span> : null}
      {afterLabel ? <span ref={tagB} className="ipr-tag ipr-tag-b" aria-hidden>{afterLabel}</span> : null}
      <div
        ref={key}
        className="ipr-key"
        role="slider"
        tabIndex={0}
        aria-label={label}
        aria-describedby={hint}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={Math.round(home)}
        onKeyDown={onKey}
      />
      <span id={hint} hidden>How much of the before picture shows, in percent. Use the arrow keys.</span>
    </div>
  );
}
