"use client";

/**
 * Industries: six plain cells, each with a pixel icon of our own. The icon is a Hugeicons icon drawn
 * once into a tiny 24 × 24 canvas; every lit pixel becomes a 4px square on the visible canvas,
 * colored along a diagonal from moss through sky to lilac, with a few lighter pixels at the top
 * right. When seen, the squares come in as a diagonal wave (40ms per diagonal, each square easing in
 * over 260ms). On desktop hover a light band sweeps across them (700ms). Nothing runs at rest.
 */

import { useEffect, useRef, type CSSProperties, type ReactNode } from "react";
import { CommandLineIcon } from "@/components/site/hugeicons";
import { Globe02Icon, BankIcon, ShoppingBag02Icon, Mortarboard01Icon, StethoscopeIcon, News01Icon } from "./icons";
import { Intro, Section } from "./parts";
import { Reveal, useInView, useReducedMotion } from "./reveal";

const ITEMS: { title: string; text: string; icon: ReactNode }[] = [
  { title: "Finance", text: "Secure portals, reporting and internal tools for banks and insurers.", icon: <BankIcon size={24} strokeWidth={2} /> },
  { title: "Retail", text: "Commerce platforms and store tools that stay fast on the busiest day.", icon: <ShoppingBag02Icon size={24} strokeWidth={2} /> },
  { title: "Education", text: "Learning platforms for schools and companies, from one class to a million learners.", icon: <Mortarboard01Icon size={24} strokeWidth={2} /> },
  { title: "Healthcare", text: "Calm, private tools for care teams and the people they look after.", icon: <StethoscopeIcon size={24} strokeWidth={2} /> },
  { title: "Media", text: "Publishing, streaming and audience tools that keep up with the news.", icon: <News01Icon size={24} strokeWidth={2} /> },
  { title: "Technology", text: "Developer platforms, dashboards and admin tools for product companies.", icon: <CommandLineIcon size={24} strokeWidth={2} /> },
];

const G = 24; // source grid
const CELL = 4; // px per pixel on screen
const DOT = 3.25; // px drawn inside each cell, so the grid reads
const STOPS: [number, number, number][] = [
  [78, 122, 91], // moss
  [79, 134, 181], // sky
  [125, 107, 176], // lilac
];

function mix(t: number): [number, number, number] {
  const k = Math.min(0.9999, Math.max(0, t)) * (STOPS.length - 1);
  const i = Math.floor(k);
  const f = k - i;
  const a = STOPS[i];
  const b = STOPS[i + 1];
  return [a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f, a[2] + (b[2] - a[2]) * f];
}

/** A stable 0–1 number per pixel, so the "lighter" pixels never change between renders. */
const hash = (x: number, y: number) => {
  const s = Math.sin(x * 127.1 + y * 311.7) * 43758.5453;
  return s - Math.floor(s);
};

const easeIn = (t: number) => 1 - Math.pow(1 - Math.min(1, Math.max(0, t)), 3);

function PixelIcon({ icon, delay }: { icon: ReactNode; delay: number }) {
  const src = useRef<HTMLSpanElement>(null);
  const cv = useRef<HTMLCanvasElement>(null);
  const seen = useInView(cv);
  const still = useReducedMotion();
  const px = useRef<{ x: number; y: number }[]>([]);
  const ready = useRef<Promise<void> | null>(null);
  const raf = useRef(0);

  // Read the icon's lit pixels once.
  useEffect(() => {
    const host = src.current;
    if (!host) return;
    ready.current = new Promise<void>((done) => {
      const svg = host.querySelector("svg");
      if (!svg) return done();
      const copy = svg.cloneNode(true) as SVGSVGElement;
      copy.setAttribute("xmlns", "http://www.w3.org/2000/svg");
      copy.setAttribute("width", String(G));
      copy.setAttribute("height", String(G));
      copy.style.color = "#000";
      const markup = copy.outerHTML.replace(/currentColor/g, "#000");
      const img = new Image();
      img.onload = () => {
        const c = document.createElement("canvas");
        c.width = G;
        c.height = G;
        const ctx = c.getContext("2d", { willReadFrequently: true });
        if (!ctx) return done();
        ctx.drawImage(img, 0, 0, G, G);
        const data = ctx.getImageData(0, 0, G, G).data;
        const out: { x: number; y: number }[] = [];
        for (let yy = 0; yy < G; yy++) for (let xx = 0; xx < G; xx++) if (data[(yy * G + xx) * 4 + 3] > 90) out.push({ x: xx, y: yy });
        px.current = out;
        done();
      };
      img.onerror = () => done();
      img.src = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(markup)}`;
    });
  }, []);

  // Draw one frame: `wave` is ms since the wave started (Infinity = all in), `sweep` 0–1 or -1.
  const draw = (wave: number, sweep: number) => {
    const c = cv.current;
    const ctx = c?.getContext("2d");
    if (!c || !ctx) return;
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    const size = G * CELL;
    if (c.width !== size * dpr) {
      c.width = size * dpr;
      c.height = size * dpr;
    }
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, size, size);
    for (const p of px.current) {
      const d = p.x + p.y; // diagonal index, 0 … 46
      const a = easeIn((wave - d * 40) / 260);
      if (a <= 0) continue;
      let [r, g, b] = mix(d / (2 * G - 2));
      // A few lighter pixels toward the top right.
      if (p.x - p.y > 8 && hash(p.x, p.y) > 0.55) {
        r += (255 - r) * 0.45;
        g += (255 - g) * 0.45;
        b += (255 - b) * 0.45;
      }
      if (sweep >= 0) {
        const band = Math.max(0, 1 - Math.abs(d / (2 * G - 2) - sweep) / 0.12);
        r += (255 - r) * band * 0.7;
        g += (255 - g) * band * 0.7;
        b += (255 - b) * band * 0.7;
      }
      ctx.fillStyle = `rgba(${r | 0}, ${g | 0}, ${b | 0}, ${a})`;
      const o = (CELL - DOT) / 2;
      ctx.fillRect(p.x * CELL + o, p.y * CELL + o, DOT, DOT);
    }
  };

  // The wave, once, when first seen.
  useEffect(() => {
    if (!seen && !still) return;
    let gone = false;
    ready.current?.then(() => {
      if (gone) return;
      if (still) return draw(Infinity, -1);
      const t0 = performance.now() + delay;
      const end = 46 * 40 + 260;
      const tick = (now: number) => {
        const t = now - t0;
        draw(t, -1);
        if (t < end) raf.current = requestAnimationFrame(tick);
      };
      raf.current = requestAnimationFrame(tick);
    });
    return () => {
      gone = true;
      cancelAnimationFrame(raf.current);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [seen, still, delay]);

  // Desktop hover: one light sweep across.
  const sweep = () => {
    if (still || !window.matchMedia("(hover: hover)").matches || !px.current.length) return;
    cancelAnimationFrame(raf.current);
    const t0 = performance.now();
    const tick = (now: number) => {
      const t = (now - t0) / 700;
      draw(Infinity, t < 1 ? -0.15 + 1.3 * (1 - Math.pow(1 - t, 2)) : -1);
      if (t < 1) raf.current = requestAnimationFrame(tick);
    };
    raf.current = requestAnimationFrame(tick);
  };

  return (
    <span className="nf-pix" onPointerEnter={sweep}>
      <span ref={src} className="nf-pix-src" aria-hidden="true">
        {icon}
      </span>
      <canvas ref={cv} className="nf-pix-cv" width={G * CELL} height={G * CELL} aria-hidden="true" />
    </span>
  );
}

export function Industries() {
  return (
    <Section id="industries" className="nf-ind" label="nf-ind-h">
      <Intro id="nf-ind-h" badge="Industries" icon={<Globe02Icon size={14} />} title="Built for teams in every serious industry." />
      <Reveal as="ul" className="nf-ind-grid">
        {ITEMS.map((it, i) => (
          <li key={it.title} className="nf-ind-cell nf-rise" style={{ "--d": `${(i % 3) * 90 + Math.floor(i / 3) * 140}ms` } as CSSProperties}>
            <PixelIcon icon={it.icon} delay={(i % 3) * 90 + Math.floor(i / 3) * 140} />
            <h3 className="nf-h3">{it.title}</h3>
            <p className="nf-body nf-ind-text">{it.text}</p>
          </li>
        ))}
      </Reveal>
    </Section>
  );
}
