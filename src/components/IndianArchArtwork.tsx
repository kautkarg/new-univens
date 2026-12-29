import React from "react";

interface Point {
  x: number;
  y: number;
}

const evalCubic = (
  p0: Point,
  p1: Point,
  p2: Point,
  p3: Point,
  t: number
): Point => {
  const mt = 1 - t;
  const mt2 = mt * mt;
  const t2 = t * t;
  return {
    x: mt2 * mt * p0.x + 3 * mt2 * t * p1.x + 3 * mt * t2 * p2.x + t2 * t * p3.x,
    y: mt2 * mt * p0.y + 3 * mt2 * t * p1.y + 3 * mt * t2 * p2.y + t2 * t * p3.y,
  };
};

// Outer foreground Indo-Islamic pointed arch (left half; mirrored across x = 180)
const OUTER_P0: Point = { x: 34, y: 92 };
const OUTER_P1: Point = { x: 34, y: 38 };
const OUTER_P2: Point = { x: 108, y: 20 };
const OUTER_P3: Point = { x: 180, y: 5 };

const INNER_P0: Point = { x: 49, y: 92 };
const INNER_P1: Point = { x: 49, y: 46 };
const INNER_P2: Point = { x: 116, y: 30 };
const INNER_P3: Point = { x: 180, y: 17 };

// Precompute mathematically exact radial voussoir stone ticks bridging outer & inner arch bands
const VOUSSOIR_TS = [0.0, 0.14, 0.28, 0.42, 0.56, 0.70, 0.85, 1.0];
const VOUSSOIR_TICKS = VOUSSOIR_TS.flatMap((t) => {
  const outer = evalCubic(OUTER_P0, OUTER_P1, OUTER_P2, OUTER_P3, t);
  const inner = evalCubic(INNER_P0, INNER_P1, INNER_P2, INNER_P3, t);
  const left = {
    x1: Number(outer.x.toFixed(1)),
    y1: Number(outer.y.toFixed(1)),
    x2: Number(inner.x.toFixed(1)),
    y2: Number(inner.y.toFixed(1)),
  };
  if (t === 1.0) return [left];
  const right = {
    x1: Number((360 - outer.x).toFixed(1)),
    y1: Number(outer.y.toFixed(1)),
    x2: Number((360 - inner.x).toFixed(1)),
    y2: Number(inner.y.toFixed(1)),
  };
  return [left, right];
});

// Helper to build radial lotus petals radiating outward from a clear central cavity
const buildLotusPetalPath = (
  cx: number,
  cy: number,
  innerR: number,
  outerR: number,
  count: number,
  angleOffsetDeg: number,
  spreadDeg: number
): string => {
  const segments: string[] = [];
  for (let i = 0; i < count; i++) {
    const aMid = ((i * 360) / count + angleOffsetDeg) * (Math.PI / 180);
    const aLeft = aMid - (spreadDeg * Math.PI) / 180;
    const aRight = aMid + (spreadDeg * Math.PI) / 180;
    const midR = innerR + (outerR - innerR) * 0.58;

    const sx = cx + innerR * Math.cos(aLeft);
    const sy = cy + innerR * Math.sin(aLeft);
    const clx = cx + midR * Math.cos(aMid - (spreadDeg * 0.9 * Math.PI) / 180);
    const cly = cy + midR * Math.sin(aMid - (spreadDeg * 0.9 * Math.PI) / 180);
    const tx = cx + outerR * Math.cos(aMid);
    const ty = cy + outerR * Math.sin(aMid);
    const crx = cx + midR * Math.cos(aMid + (spreadDeg * 0.9 * Math.PI) / 180);
    const cry = cy + midR * Math.sin(aMid + (spreadDeg * 0.9 * Math.PI) / 180);
    const ex = cx + innerR * Math.cos(aRight);
    const ey = cy + innerR * Math.sin(aRight);

    segments.push(
      `M${sx.toFixed(1)} ${sy.toFixed(1)} Q${clx.toFixed(1)} ${cly.toFixed(1)} ${tx.toFixed(1)} ${ty.toFixed(1)} Q${crx.toFixed(1)} ${cry.toFixed(1)} ${ex.toFixed(1)} ${ey.toFixed(1)}`
    );
  }
  return segments.join(" ");
};

const CENTRAL_LOTUS_INNER = buildLotusPetalPath(180, 78, 23, 36, 12, -90, 14);
const CENTRAL_LOTUS_OUTER = buildLotusPetalPath(180, 78, 30, 42, 12, -75, 11);

// Build delicate 12-petal spandrel rosette medallion centered at (cx, cy)
const buildRosettePetals = (cx: number, cy: number): string =>
  buildLotusPetalPath(cx, cy, 4.2, 12.2, 12, -90, 14);

const LEFT_ROSETTE_PATH = buildRosettePetals(46, 23);
const RIGHT_ROSETTE_PATH = buildRosettePetals(314, 23);

// Repeating diamond jali frieze segment inside pillar capitals
const buildJaliRow = (xStart: number, yTop: number, yBot: number, count: number, step: number): string => {
  const segs: string[] = [];
  const yMid = (yTop + yBot) / 2;
  for (let i = 0; i < count; i++) {
    const x0 = xStart + i * step;
    const xMid = x0 + step / 2;
    const x1 = x0 + step;
    segs.push(
      `M${x0} ${yMid} L${xMid} ${yTop} L${x1} ${yMid} L${xMid} ${yBot} Z`
    );
  }
  return segs.join(" ");
};

const LEFT_CAPITAL_JALI = buildJaliRow(14, 96, 103, 3, 7.5);
const RIGHT_CAPITAL_JALI = buildJaliRow(323.5, 96, 103, 3, 7.5);

export const IndianArchArtwork: React.FC = () => (
  <svg
    viewBox="0 0 360 156"
    preserveAspectRatio="xMidYMid slice"
    fill="none"
    aria-hidden="true"
    className="pointer-events-none absolute inset-0 h-full w-full"
  >
    {/* Subtle receding corridor floor & perspective plinth lines */}
    <g stroke="#DEEFE4" strokeWidth="0.7" strokeOpacity="0.14">
      <path d="M0 156 L132 128 L228 128 L360 156" />
      <path d="M22 156 L142 128" />
      <path d="M338 156 L218 128" />
      <line x1="112" y1="138" x2="248" y2="138" />
      <line x1="94" y1="148" x2="266" y2="148" />
    </g>

    {/* Midground & inner receding colonnade pointed arches */}
    <g stroke="#DEEFE4" strokeWidth="0.75" strokeOpacity="0.16">
      <path d="M84 96 C84 56 132 39 180 28 C228 39 276 56 276 96" />
      <path d="M93 96 C93 62 136 46 180 35 C224 46 267 62 267 96" />
      {/* Midground slender pillar shafts */}
      <line x1="84" y1="96" x2="84" y2="142" />
      <line x1="76" y1="96" x2="76" y2="144" />
      <line x1="276" y1="96" x2="276" y2="142" />
      <line x1="284" y1="96" x2="284" y2="144" />
      <line x1="73" y1="96" x2="96" y2="96" />
      <line x1="264" y1="96" x2="287" y2="96" />
      <line x1="73" y1="101" x2="93" y2="101" />
      <line x1="267" y1="101" x2="287" y2="101" />
    </g>

    {/* Innermost vault framing halo */}
    <path
      d="M116 102 C116 68 146 53 180 43 C214 53 244 68 244 102"
      stroke="#DEEFE4"
      strokeWidth="0.65"
      strokeOpacity="0.11"
    />

    {/* Central ceiling lotus mandala halo — clear cavity around centered ServiceIcon */}
    <g stroke="#DEEFE4" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="180" cy="78" r="23" strokeWidth="0.95" strokeOpacity="0.28" />
      <circle cx="180" cy="78" r="20" strokeWidth="0.55" strokeOpacity="0.14" strokeDasharray="1.8 2.4" />
      <path d={CENTRAL_LOTUS_INNER} strokeWidth="0.85" strokeOpacity="0.24" />
      <path d={CENTRAL_LOTUS_OUTER} strokeWidth="0.7" strokeOpacity="0.17" />
      <circle cx="180" cy="78" r="44.5" strokeWidth="0.6" strokeOpacity="0.12" strokeDasharray="2 3" />
    </g>

    {/* Hanging architectural colonnade lanterns */}
    <g stroke="#DEEFE4" strokeWidth="0.7" strokeOpacity="0.22" strokeLinejoin="round">
      {/* Left lantern */}
      <line x1="70" y1="45" x2="70" y2="66" />
      <path d="M66.5 69 Q70 64.5 73.5 69 Z" />
      <path d="M65.5 69 L74.5 69 L73 79 L70 82 L67 79 Z" />
      <line x1="70" y1="69" x2="70" y2="82" strokeOpacity="0.15" />
      <line x1="70" y1="82" x2="70" y2="85.5" />

      {/* Right lantern */}
      <line x1="290" y1="45" x2="290" y2="66" />
      <path d="M286.5 69 Q290 64.5 293.5 69 Z" />
      <path d="M285.5 69 L294.5 69 L293 79 L290 82 L287 79 Z" />
      <line x1="290" y1="69" x2="290" y2="82" strokeOpacity="0.15" />
      <line x1="290" y1="82" x2="290" y2="85.5" />
    </g>

    {/* Foreground outer pointed arch & alternating stone voussoir band */}
    <g stroke="#DEEFE4" strokeLinecap="round">
      <path
        d="M34 92 C34 38 108 20 180 5 C252 20 326 38 326 92"
        strokeWidth="1.05"
        strokeOpacity="0.28"
      />
      <path
        d="M49 92 C49 46 116 30 180 17 C244 30 311 46 311 92"
        strokeWidth="0.9"
        strokeOpacity="0.24"
      />
      {VOUSSOIR_TICKS.map((seg, idx) => (
        <line
          key={idx}
          x1={seg.x1}
          y1={seg.y1}
          x2={seg.x2}
          y2={seg.y2}
          strokeWidth="0.7"
          strokeOpacity="0.19"
        />
      ))}
    </g>

    {/* Upper architectural cornice & spandrel frames */}
    <g stroke="#DEEFE4" strokeWidth="0.75" strokeOpacity="0.2">
      <line x1="12" y1="5" x2="348" y2="5" />
      <line x1="18" y1="5" x2="18" y2="92" />
      <line x1="342" y1="5" x2="342" y2="92" />
      {/* Subtle corner scroll curls framing the rosettes */}
      <path d="M18 42 Q26 42 30 36" strokeOpacity="0.15" />
      <path d="M342 42 Q334 42 330 36" strokeOpacity="0.15" />
      <path d="M68 5 Q68 13 62 17" strokeOpacity="0.15" />
      <path d="M292 5 Q292 13 298 17" strokeOpacity="0.15" />
    </g>

    {/* Twin floral rosette spandrel medallions */}
    <g stroke="#DEEFE4" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="46" cy="23" r="13.5" strokeWidth="0.85" strokeOpacity="0.24" />
      <circle cx="46" cy="23" r="4" strokeWidth="0.7" strokeOpacity="0.22" />
      <path d={LEFT_ROSETTE_PATH} strokeWidth="0.7" strokeOpacity="0.2" />

      <circle cx="314" cy="23" r="13.5" strokeWidth="0.85" strokeOpacity="0.24" />
      <circle cx="314" cy="23" r="4" strokeWidth="0.7" strokeOpacity="0.22" />
      <path d={RIGHT_ROSETTE_PATH} strokeWidth="0.7" strokeOpacity="0.2" />
    </g>

    {/* Foreground carved colonnade pillars & jali diamond impost friezes */}
    <g stroke="#DEEFE4" strokeWidth="0.8" strokeOpacity="0.23">
      {/* Left pillar capital & shaft */}
      <line x1="11" y1="92" x2="52" y2="92" />
      <line x1="12" y1="96" x2="50" y2="96" />
      <path d={LEFT_CAPITAL_JALI} strokeWidth="0.65" strokeOpacity="0.2" />
      <line x1="12" y1="103" x2="50" y2="103" />
      <line x1="16" y1="107" x2="46" y2="107" />
      <line x1="18" y1="107" x2="18" y2="156" />
      <line x1="34" y1="107" x2="34" y2="156" />
      <line x1="44" y1="107" x2="44" y2="156" strokeOpacity="0.16" />

      {/* Right pillar capital & shaft */}
      <line x1="308" y1="92" x2="349" y2="92" />
      <line x1="310" y1="96" x2="348" y2="96" />
      <path d={RIGHT_CAPITAL_JALI} strokeWidth="0.65" strokeOpacity="0.2" />
      <line x1="310" y1="103" x2="348" y2="103" />
      <line x1="314" y1="107" x2="344" y2="107" />
      <line x1="342" y1="107" x2="342" y2="156" />
      <line x1="326" y1="107" x2="326" y2="156" />
      <line x1="316" y1="107" x2="316" y2="156" strokeOpacity="0.16" />

      {/* Outer subtle stone wall ashlar course lines */}
      <line x1="0" y1="30" x2="18" y2="30" strokeOpacity="0.12" />
      <line x1="0" y1="62" x2="18" y2="62" strokeOpacity="0.12" />
      <line x1="342" y1="30" x2="360" y2="30" strokeOpacity="0.12" />
      <line x1="342" y1="62" x2="360" y2="62" strokeOpacity="0.12" />
    </g>
  </svg>
);
