/* The agent's scan over the Blend card (our own code, user's pick 2026-12-07).
 * Inspiration: jakubantalik's agent scan animation.
 *
 * A leaning band sweeps across the card, again and again, while the agent reads it:
 * - fine dots trail behind its edge, thickest along the card's outline and over its parts,
 *   flickering a little in three groups out of step;
 * - the edge itself sparkles with a thin strip of brighter squares;
 * - each part the edge crosses (the picture, the title, the button) gets four corner brackets
 *   and sheds a few small squares that drift off its outline and shrink away;
 * - a small round head rides the edge at the card's top and bottom;
 * - a mono readout above the card gives its size and how far the scan is, and a small one rides the edge.
 * All of it is one canvas over the card (difference blend, so it reads on the light card and the dark
 * one) plus one line of text. It comes in slowly and leaves fast (420ms in, 160ms out).
 * Blend never starts it under reduced motion.
 */

const PAD = 28; // room around the card for brackets, dust and the readout
const SWEEP = 2700; // one pass, edge to edge
const ANGLE = 18; // the band's lean, degrees
const INK = "#c7c3c2";

type Box = { x: number; y: number; w: number; h: number; text: boolean };
type Dot = { x: number; y: number; s: number; a: number; g: number };
type Spark = { x: number; y: number; v: number; r: number };
type Dust = { x: number; y: number; nx: number; ny: number; s: number; fill: boolean; far: number; at: number };

// a steady pseudo random number in 0..1 for a seed, so every run draws the same field
const rand = (n: number) => {
  const s = Math.sin(n * 127.1 + 311.7) * 43758.5453;
  return s - Math.floor(s);
};
const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const ramp = (a: number, b: number, v: number) => {
  const t = clamp((v - a) / (b - a));
  return t * t * (3 - 2 * t);
};
const inOut = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
const outQuad = (t: number) => 1 - (1 - t) * (1 - t);

export function scan(card: HTMLElement): { cancel: () => void } {
  const host = card.parentElement;
  if (!host) return { cancel() {} };
  if (getComputedStyle(host).position === "static") host.style.position = "relative";

  const layer = document.createElement("div");
  layer.className = "lp-scan";
  layer.setAttribute("aria-hidden", "true");
  const canvas = document.createElement("canvas");
  const read = document.createElement("span");
  read.className = "lp-scan-read";
  const pos = document.createElement("span"); // where the edge is, beside its top head
  pos.className = "lp-scan-read lp-scan-pos";
  layer.append(canvas, read, pos);
  host.append(layer);
  const ctx = canvas.getContext("2d");

  let w = 0, h = 0, lean = 0, dpr = 1;
  let parts: Box[] = [], dots: Dot[] = [], sparks: Spark[] = [], dust: (Dust & { part: number })[] = [];
  let centres: { cx: number; cy: number }[] = [];
  let wire: { x: number; y: number }[] = []; // the parts' dotted outlines, under the trail

  // how much of the card sits under a point: 1 on an outline or over text, fading out within a few px
  const weight = (x: number, y: number) => {
    let v = 0.7 * Math.exp(-((Math.min(x, w - x, y, h - y) / 5) ** 2));
    for (const p of parts) {
      const ox = Math.max(p.x - x, 0, x - p.x - p.w), oy = Math.max(p.y - y, 0, y - p.y - p.h);
      const inside = !ox && !oy;
      if (p.text && inside) return 1;
      const d = inside ? Math.min(x - p.x, p.x + p.w - x, y - p.y, p.y + p.h - y) : Math.hypot(ox, oy);
      v = Math.max(v, 0.9 * Math.exp(-((d / 4) ** 2)) + (inside ? 0.1 : 0));
    }
    return Math.min(1, v);
  };

  const measure = () => {
    const c = card.getBoundingClientRect();
    w = c.width;
    h = c.height;
    if (!w || !h) return;
    lean = h * Math.tan((ANGLE * Math.PI) / 180);
    layer.style.left = `${card.offsetLeft - PAD}px`;
    layer.style.top = `${card.offsetTop - PAD}px`;
    layer.style.width = `${w + PAD * 2}px`;
    layer.style.height = `${h + PAD * 2}px`;
    dpr = Math.min(2, window.devicePixelRatio || 1);
    canvas.width = Math.round((w + PAD * 2) * dpr);
    canvas.height = Math.round((h + PAD * 2) * dpr);

    const box = (el: Element | null, text: boolean): Box | null => {
      if (!el) return null;
      const r = el.getBoundingClientRect();
      return r.width > 3 && r.height > 3 ? { x: r.left - c.left, y: r.top - c.top, w: r.width, h: r.height, text } : null;
    };
    parts = [box(card.querySelector("img"), false), box(card.querySelector(".lp-blend-title"), true), box(card.querySelector(".lp-blend-btn"), false)].filter(Boolean) as Box[];
    centres = parts.map((p) => ({ cx: p.x + p.w / 2, cy: p.y + p.h / 2 }));

    wire = [];
    const along = (ax: number, ay: number, bx: number, by: number) => {
      const n = Math.max(1, Math.round(Math.hypot(bx - ax, by - ay) / 4.8));
      for (let i = 0; i < n; i++) wire.push({ x: ax + ((bx - ax) * i) / n, y: ay + ((by - ay) * i) / n });
    };
    for (const p of parts) {
      if (p.text) along(p.x, p.y + p.h * 0.56, p.x + p.w, p.y + p.h * 0.56);
      else {
        along(p.x, p.y, p.x + p.w, p.y);
        along(p.x + p.w, p.y, p.x + p.w, p.y + p.h);
        along(p.x + p.w, p.y + p.h, p.x, p.y + p.h);
        along(p.x, p.y + p.h, p.x, p.y);
      }
    }
    dots = [];
    for (let gy = 2.5, i = 0; gy < h; gy += 5) {
      for (let gx = 2.5; gx < w; gx += 5, i++) {
        const x = gx + (rand(i * 1.3) - 0.5) * 3, y = gy + (rand(i * 2.7 + 9) - 0.5) * 3;
        let v = weight(x, y);
        if (v < 0.1) {
          if (rand(i * 0.71 + 4) > 0.03) continue;
          v = 0.15;
        }
        dots.push({ x, y, s: 0.7 + 1.5 * v * (0.6 + 0.4 * rand(i + 77)), a: v > 0.66 ? 0.95 : v > 0.33 ? 0.65 : 0.35, g: Math.floor(rand(i * 5.1) * 3) });
      }
    }
    sparks = [];
    for (let gy = 2.25, i = 0; gy < h; gy += 4.5) {
      for (let gx = 2.25; gx < w; gx += 4.5, i++) {
        const x = gx + (rand(i * 3.9 + 1) - 0.5) * 2.2, y = gy + (rand(i * 6.1 + 2) - 0.5) * 2.2;
        sparks.push({ x, y, v: weight(x, y), r: rand(i * 8.3 + 5) });
      }
    }
    dust = [];
    parts.forEach((p, pi) => {
      const n = p.w * p.h > 1600 ? 3 : 2, round = 2 * (p.w + p.h);
      for (let j = 0; j < n; j++) {
        let u = ((j + rand(pi * 7 + j * 2)) / n) * round, x, y, nx = 0, ny = 0;
        if (u < p.w) [x, y, ny] = [p.x + u, p.y, -1];
        else if ((u -= p.w) < p.h) [x, y, nx] = [p.x + p.w, p.y + u, 1];
        else if ((u -= p.h) < p.w) [x, y, ny] = [p.x + p.w - u, p.y + p.h, 1];
        else [x, y, nx] = [p.x, p.y + p.h - (u - p.w), -1];
        const k = rand(pi * 3 + j * 5 + 1);
        dust.push({ part: pi, x, y, nx, ny, s: k < 0.4 ? 3 : k < 0.8 ? 5 : 7, fill: k < 0.4, far: 3 + 6 * rand(pi + j * 9), at: (0.05 * j) / n });
      }
    });
  };

  const BACK = Math.max(90, Math.min(200, 340 * 0.42)) * 0.8; // the dot trail behind the edge
  const FRONT = 80; // how far the trail fades in ahead of it
  const STRIP = 198, AHEAD = STRIP * 0.2; // the sparkle strip

  let label = "", posText = "";
  const draw = (t: number) => {
    if (!ctx || !w) return;
    const k = (t % SWEEP) / SWEEP;
    const x0 = -(BACK + FRONT + 6), x1 = w + lean + 24;
    const ex = x0 + (x1 - x0) * inOut(k) + BACK; // the edge, where it crosses the card's top
    const edgeAt = (y: number) => ex - (y / h) * lean;

    ctx.setTransform(dpr, 0, 0, dpr, PAD * dpr, PAD * dpr);
    ctx.clearRect(-PAD, -PAD, w + PAD * 2, h + PAD * 2);
    ctx.fillStyle = INK;
    ctx.strokeStyle = INK;

    // inside the card: the dot trail and the sparkle strip
    ctx.save();
    ctx.beginPath();
    ctx.roundRect(0, 0, w, h, parseFloat(getComputedStyle(card).borderTopLeftRadius) || 0);
    ctx.clip();
    const flick = [0, 1, 2].map((g) => 1 - 0.175 * (1 + Math.sin(t / (260 + g * 150) + g * 2.1)));
    for (const d of dots) {
      const dd = edgeAt(d.y) - d.x; // px behind the edge (negative: ahead of it)
      if (dd < -FRONT || dd > BACK) continue;
      // brightest at the edge: a soft rise ahead of it, a long fade behind it
      const band = dd < 0 ? 1 - ramp(0, FRONT, -dd) : Math.pow(1 - dd / BACK, 0.7);
      const a = clamp(band) * d.a * flick[d.g] * 0.76;
      if (a < 0.02) continue;
      ctx.globalAlpha = a;
      ctx.fillRect(d.x - d.s / 2, d.y - d.s / 2, d.s, d.s);
    }
    for (const d of wire) {
      const dd = edgeAt(d.y) - d.x;
      if (dd < -FRONT || dd > BACK) continue;
      ctx.globalAlpha = 0.6 * (dd < 0 ? 1 - ramp(0, FRONT, -dd) : Math.pow(1 - dd / BACK, 0.7));
      ctx.fillRect(d.x - 1, d.y - 1, 2, 2);
    }
    const beat = Math.floor(t / 70);
    for (const s of sparks) {
      const dd = edgeAt(s.y) - s.x;
      if (dd < -AHEAD || dd > STRIP) continue;
      const u = (dd + AHEAD) / (AHEAD + STRIP), peak = (AHEAD + STRIP * 0.18) / (AHEAD + STRIP);
      const f = u < peak ? ramp(0, peak, u) : 1 - ramp(peak, 1, u);
      const q = clamp(Math.pow(f, 1.25) * (0.55 + 1.03 * s.v) * 0.15);
      if (rand(s.r * 97.1 + beat * 0.37) > q * 1.4) continue; // a square shows by chance, likelier where it is stronger
      const size = Math.max(0.6, 4.1 * (0.45 + 0.55 * q) * (0.6 + 0.4 * s.r));
      ctx.globalAlpha = [0.22, 0.42, 0.66, 1][Math.min(3, Math.floor(q * 4))];
      ctx.fillRect(s.x - size / 2, s.y - size / 2, size, size);
    }
    ctx.restore();

    // around each part the edge has passed: brackets, then dust
    const trail = w * 0.6, dustTrail = trail * 2;
    ctx.lineWidth = 1;
    parts.forEach((p, i) => {
      const d = edgeAt(centres[i].cy) - centres[i].cx;
      if (d < 0 || d > dustTrail) return;
      const life = d / trail;
      if (life < 1) {
        const pop = outQuad(clamp(d / 24)), gap = 3 + 2 * (1 - pop), l = Math.min(6, p.w / 3, p.h / 3);
        const X = p.x - gap, Y = p.y - gap, W = p.w + gap * 2, H = p.h + gap * 2;
        ctx.globalAlpha = 1 - ramp(0.45, 1, life);
        ctx.beginPath();
        ctx.moveTo(X, Y + l); ctx.lineTo(X, Y); ctx.lineTo(X + l, Y);
        ctx.moveTo(X + W - l, Y); ctx.lineTo(X + W, Y); ctx.lineTo(X + W, Y + l);
        ctx.moveTo(X + W, Y + H - l); ctx.lineTo(X + W, Y + H); ctx.lineTo(X + W - l, Y + H);
        ctx.moveTo(X + l, Y + H); ctx.lineTo(X, Y + H); ctx.lineTo(X, Y + H - l);
        ctx.stroke();
      }
      ctx.globalAlpha = 1;
      for (const s of dust) {
        if (s.part !== i) continue;
        const dl = clamp((d / dustTrail - s.at) / 0.95);
        if (dl <= 0 || dl >= 1) continue;
        const grow = outQuad(clamp(dl / 0.1)), away = ramp(0.6, 1, dl);
        const r = s.far * grow + 6 * away, size = Math.max(1, Math.round(s.s * (0.4 + 0.6 * grow) * (1 - 0.55 * away)));
        const x = Math.round(s.x + s.nx * r), y = Math.round(s.y + s.ny * r);
        if (s.fill) ctx.fillRect(x - size / 2, y - size / 2, size, size);
        else ctx.strokeRect(x - size / 2 + 0.5, y - size / 2 + 0.5, size - 1, size - 1);
      }
    });

    // the heads riding the edge, at the card's top and bottom
    ctx.globalAlpha = 1;
    for (const [x, y] of [[ex, 0], [ex - lean, h]]) {
      if (x < 0 || x > w) continue;
      ctx.beginPath();
      ctx.arc(x, y, 2.2, 0, Math.PI * 2);
      ctx.fill();
    }

    pos.style.opacity = ex > 0 && ex < w ? "1" : "0";
    pos.style.transform = `translate(${(ex + PAD + 6).toFixed(1)}px, 0)`;
    const at = `X.${String(Math.round(clamp(ex / w) * 999)).padStart(3, "0")}`;
    if (at !== posText) pos.textContent = posText = at;
    const next = `${Math.round(w)} × ${Math.round(h)} SCANNING ${Math.round(clamp((ex - lean / 2) / w) * 100)}%`;
    if (next !== label) read.textContent = label = next;
  };

  measure();
  const ro = new ResizeObserver(measure);
  ro.observe(card);

  let raf = 0, start = 0;
  const frame = (now: number) => {
    if (!start) start = now;
    draw(now - start);
    raf = requestAnimationFrame(frame);
  };
  raf = requestAnimationFrame(frame);
  requestAnimationFrame(() => layer.setAttribute("data-on", "")); // fades in

  let done = false;
  return {
    cancel() {
      if (done) return;
      done = true;
      ro.disconnect();
      layer.removeAttribute("data-on"); // fades out, fast
      window.setTimeout(() => {
        cancelAnimationFrame(raf);
        layer.remove();
      }, 200);
    },
  };
}
