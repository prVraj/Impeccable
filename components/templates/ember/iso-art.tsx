/**
 * Small isometric line drawings for the Benefits cells: one quiet scene per benefit, thin lines on
 * the dark cell, one ember accent each. They stay still. On desktop hover the scene acts out its
 * benefit (slow in), then keeps a quiet loop while the pointer stays: the blocks float a little in
 * place, the skill file reads and ticks again and again. It settles back when the pointer leaves.
 * Phones and reduced motion get the still drawing. Pure SVG + CSS, no packages.
 */

import type { CSSProperties, ReactNode } from "react";

/* ---------- isometric projection ---------- */

const C = 0.8660254; // cos 30°
type Pt = [number, number];
/** A point in the scene (x to the lower right, y to the lower left, z up) to the drawing. */
const P = (x: number, y: number, z = 0): Pt => [(x - y) * C, (x + y) * 0.5 - z];
const pts = (list: Pt[]) => list.map(([a, b]) => `${a.toFixed(1)},${b.toFixed(1)}`).join(" ");
/** The flat rectangle x,y w×d lying at height z. */
const flat = (x: number, y: number, w: number, d: number, z = 0) => pts([P(x, y, z), P(x + w, y, z), P(x + w, y + d, z), P(x, y + d, z)]);
const seg = (x1: number, y1: number, x2: number, y2: number, z = 0) => {
  const [a, b] = P(x1, y1, z);
  const [c, d] = P(x2, y2, z);
  return { x1: a, y1: b, x2: c, y2: d };
};
/** Lays children drawn in plane units (x right, y down) onto the floor plane at height z. */
const plane = (x: number, y: number, z = 0) => {
  const [tx, ty] = P(x, y, z);
  return `matrix(${C} 0.5 ${-C} 0.5 ${tx.toFixed(1)} ${ty.toFixed(1)})`;
};

/** A box: its two visible sides and its top. */
function Box({ x, y, w, d, z = 0, h, className }: { x: number; y: number; w: number; d: number; z?: number; h: number; className?: string }) {
  return (
    <g className={className}>
      <polygon className="iso-side" points={pts([P(x, y + d, z), P(x + w, y + d, z), P(x + w, y + d, z + h), P(x, y + d, z + h)])} />
      <polygon className="iso-side iso-side-r" points={pts([P(x + w, y, z), P(x + w, y + d, z), P(x + w, y + d, z + h), P(x + w, y, z + h)])} />
      <polygon className="iso-face" points={flat(x, y, w, d, z + h)} />
    </g>
  );
}

/** Tiny square marks on the corners of a flat rectangle, like the crossing squares of the page. */
function Nodes({ x, y, w, d, z = 0 }: { x: number; y: number; w: number; d: number; z?: number }) {
  return (
    <g className="iso-node">
      {[P(x, y, z), P(x + w, y, z), P(x + w, y + d, z), P(x, y + d, z)].map(([a, b], i) => (
        <rect key={i} x={a - 2} y={b - 2} width={4} height={4} />
      ))}
    </g>
  );
}

/** The faint floor: two families of dashed lines, faded out toward the edges. */
function Floor() {
  const lines = [];
  for (let k = -160; k <= 160; k += 40) {
    lines.push(<line key={`a${k}`} {...seg(k, -170, k, 170)} />, <line key={`b${k}`} {...seg(-170, k, 170, k)} />);
  }
  return <g className="iso-floor">{lines}</g>;
}

function Art({ label, children, cy }: { label: string; children: ReactNode; cy: number }) {
  return (
    <svg className="lp-iso" viewBox="-180 -100 360 200" role="img" aria-label={label} focusable="false">
      <g transform={`translate(0 ${cy})`}>
        <Floor />
        {children}
      </g>
    </svg>
  );
}

const d = (ms: number) => ({ "--iso-d": `${ms}ms` }) as CSSProperties;

/** After the hover scene lands, a soft float in place: `lift` px up and back, starting at `at` ms. */
function Idle({ lift, at, children }: { lift: number; at: number; children: ReactNode }) {
  return (
    <g className="iso-idle" style={{ "--bob": `${-lift}px`, "--idle-d": `${at}ms` } as CSSProperties}>
      {children}
    </g>
  );
}

/* ---------- 1. Install prompt: the prompt runs, the piece drops into its slot in the project ---------- */

export function InstallArt() {
  return (
    <Art label="A terminal runs the prompt and the piece drops into the project" cy={38}>
      {/* the project */}
      <polygon className="iso-plate" points={flat(-55, -55, 110, 110)} />
      <line className="iso-hint" {...seg(-45, -45, 0, -45)} />
      <line className="iso-hint" {...seg(-45, -35, -15, -35)} />
      <polygon className="iso-slot" points={flat(-6, 2, 32, 32)} style={d(650)} />
      <Nodes x={-55} y={-55} w={110} d={110} />
      {/* drop guides from the terminal */}
      {[[-40, -40], [40, -40], [40, 10], [-40, 10]].map(([x, y]) => (
        <line key={`${x}${y}`} className="iso-guide" x1={P(x, y, 0)[0]} y1={P(x, y, 0)[1]} x2={P(x, y, 78)[0]} y2={P(x, y, 78)[1]} />
      ))}
      {/* the piece */}
      <g className="iso-move iso-drop" style={d(260)}>
        <Idle lift={3} at={1200}>
          <Box x={-3} y={5} w={26} d={26} z={40} h={6} className="iso-piece" />
        </Idle>
      </g>
      {/* the terminal */}
      <polygon className="iso-panel" points={flat(-40, -40, 80, 50, 78)} />
      <Nodes x={-40} y={-40} w={80} d={50} z={78} />
      <g transform={plane(-40, -40, 78)}>
        <path className="iso-ink" d="M8 9 l4 3 l-4 3" />
        <line className="iso-ink" x1={17} y1={12} x2={52} y2={12} />
        <line className="iso-hint" x1={8} y1={22} x2={44} y2={22} />
        <line className="iso-run" x1={8} y1={32} x2={60} y2={32} pathLength={1} style={d(0)} />
      </g>
    </Art>
  );
}

/* ---------- 2. Blend prompt: color and type layers settle onto the card, the button takes the color ---------- */

export function BlendArt() {
  return (
    <Art label="Color and type layers settle onto a card" cy={36}>
      {/* the card. Once settled, the three layers breathe apart a little: card 2px, type 4px, color 6px,
          so the gaps between them only ever grow, never close. */}
      <Idle lift={2} at={1700}>
        <polygon className="iso-plate" points={flat(-50, -35, 100, 70)} />
        <polygon className="iso-hint-fill" points={flat(-42, -27, 40, 54)} />
        <line className="iso-hint" {...seg(6, -25, 40, -25)} />
        <line className="iso-hint" {...seg(6, -15, 30, -15)} />
        <polygon className="iso-btn" points={flat(8, 14, 32, 12)} style={d(780)} />
        <Nodes x={-50} y={-35} w={100} d={70} />
      </Idle>
      {/* type */}
      <g className="iso-move iso-sink-1" style={d(120)}>
        <Idle lift={4} at={1820}>
          <polygon className="iso-layer" points={flat(-50, -35, 100, 70, 38)} />
          <g transform={plane(-50, -35, 38)}>
            <text className="iso-type" x={50} y={44} textAnchor="middle">
              Aa
            </text>
          </g>
        </Idle>
      </g>
      {/* color */}
      <g className="iso-move iso-sink-2" style={d(0)}>
        <Idle lift={6} at={1940}>
          <polygon className="iso-layer" points={flat(-50, -35, 100, 70, 78)} />
          <polygon className="iso-swatch" points={flat(-38, -22, 18, 18, 78)} />
          <polygon className="iso-swatch" points={flat(-14, -22, 18, 18, 78)} />
          <polygon className="iso-swatch iso-swatch-on" points={flat(10, -22, 18, 18, 78)} />
          <Nodes x={-50} y={-35} w={100} d={70} z={78} />
        </Idle>
      </g>
    </Art>
  );
}

/* ---------- 3. Skills: the page is read line by line, then the checks tick one by one, on a loop ---------- */

/** The skill file's lines: [y, end x]. The first is the title. */
const SKILL_LINES: [number, number][] = [
  [12, 44],
  [26, 66],
  [36, 66],
  [46, 40],
  [62, 66],
  [72, 66],
  [82, 40],
];

export function SkillsArt() {
  return (
    <Art label="A skill file is read and its checks tick one by one" cy={22}>
      {/* the skill file */}
      <polygon className="iso-plate" points={flat(-70, -50, 80, 100)} />
      <g transform={plane(-70, -50)}>
        {SKILL_LINES.map(([y, x2], i) => (
          <line key={y} className={i === 0 ? "iso-ink" : "iso-hint"} x1={10} y1={y} x2={x2} y2={y} />
        ))}
        {/* hover loop: each line loads left to right as the scan line passes it */}
        {/* .iso-loop fades the whole loop out when the pointer leaves, from wherever it was (no snap) */}
        <g className="iso-loop">
          {SKILL_LINES.map(([y, x2], i) => (
            <line key={`l${y}`} className={`iso-load iso-load-${i}`} x1={10} y1={y} x2={x2} y2={y} pathLength={1} />
          ))}
          <g className="iso-scan">
            <line className="iso-scanline" x1={4} y1={6} x2={76} y2={6} />
          </g>
        </g>
      </g>
      <Nodes x={-70} y={-50} w={80} d={100} />
      {/* the checks */}
      <line className="iso-guide" {...seg(10, -30, 30, -30, 30)} />
      <polygon className="iso-panel" points={flat(30, -44, 44, 70, 30)} />
      <Nodes x={30} y={-44} w={44} d={70} z={30} />
      <g transform={plane(30, -44, 30)}>
        {[0, 1, 2].map((i) => (
          <g key={i} transform={`translate(0 ${12 + i * 20})`}>
            <rect className="iso-check" x={8} y={0} width={9} height={9} />
            <g className="iso-loop">
              <path className={`iso-tick iso-tick-${i}`} d="M10 4.5 l2 2 l3.5 -4" pathLength={1} />
            </g>
            <line className="iso-hint" x1={22} y1={4.5} x2={i === 1 ? 32 : 38} y2={4.5} />
          </g>
        ))}
      </g>
    </Art>
  );
}

/* ---------- 4. Plain React: the extra packages fall away, only React stays ---------- */

export function ReactArt() {
  const extras: [number, number][] = [
    [-80, -14],
    [48, -78],
    [52, 30],
  ];
  return (
    <Art label="Extra packages fall away and only the React block stays" cy={30}>
      {extras.map(([x, y], i) => (
        <g key={i} className="iso-move iso-away" style={d(i * 140)}>
          <line className="iso-guide" {...seg(x + 10, y + 10, x < 0 ? -22 : 22, y < 0 ? -22 : 22, 0)} />
          <Box x={x} y={y} w={20} d={20} h={20} className="iso-extra" />
        </g>
      ))}
      <g className="iso-move iso-rise" style={d(300)}>
        <Idle lift={5} at={1250}>
          <Box x={-22} y={-22} w={44} d={44} h={40} className="iso-core" />
          <g transform={plane(0, 0, 40)}>
            {[0, 60, 120].map((r) => (
              <ellipse key={r} className="iso-atom" cx={0} cy={0} rx={15} ry={5.5} transform={`rotate(${r})`} />
            ))}
            <circle className="iso-atom-dot" cx={0} cy={0} r={2} />
          </g>
          <Nodes x={-22} y={-22} w={44} d={44} z={40} />
        </Idle>
      </g>
    </Art>
  );
}
