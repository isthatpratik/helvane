"use client";

import { cn, useEffectCanvas, type EffectCanvasFrame } from "@helvane/core";
import {
  type ComponentProps,
  type FocusEvent,
  type PointerEvent,
  type ReactNode,
  useCallback,
  useEffect,
  useRef,
  useState,
} from "react";

/* ─────────────────────────────────────────────────────────────────────────
 * Dot Sculpture
 * A 3D shape drawn as a grid of halftone dots. Each dot's size and ink follow
 * the shape's shading, so a flat grid reads as a lit, curved form. Move the
 * pointer over it and the dots near the pointer light up in colour, a band of
 * light runs along the shape, and both fade back to ink. Focus inside the
 * element plays one slow sweep from end to end, so the effect is not
 * pointer-only.
 *
 * Canvas 2D through the shared `useEffectCanvas` loop. The shape is projected
 * once per size, seed or shape change: parametric surface samples go through
 * a z-buffer on the dot grid, and the ink layer is drawn once into an
 * offscreen canvas. A frame only copies that layer and draws the lit dots,
 * batched by colour. The loop sleeps when nothing is lit.
 * ───────────────────────────────────────────────────────────────────────── */

export type DotSculptureShape = "ribbon" | "wave" | "arc" | "knot";
export type DotSculptureTone = "spectrum" | "accent" | "ink";
export type DotSculptureQuality = "low" | "medium" | "high";

/** Dot pitch in CSS px per quality step. Smaller pitch means more dots and more cost. */
const PITCH: Record<DotSculptureQuality, number> = { low: 11, medium: 8, high: 6 };

/** Highlight colours per tone, all tokens. The first colour shows on about 40% of lit dots. */
const TONES: Record<DotSculptureTone, readonly string[]> = {
  spectrum: [
    "var(--hv-color-accent)",
    "var(--hv-chart-2)",
    "var(--hv-chart-5)",
    "var(--hv-chart-4)",
    "var(--hv-chart-6)",
    "var(--hv-chart-3)",
  ],
  accent: ["var(--hv-color-accent)", "var(--hv-chart-1)"],
  ink: ["var(--hv-color-fg)"],
};

/** Default shape area as [top, right, bottom, left] insets, each a fraction of the element size. */
const DEFAULT_AREA = [0.3, 0, 0.12, 0] as const;

/** Light direction (x right, y up, z toward you), normalised. */
const LIGHT = (() => {
  const l = [-0.45, 0.6, 0.66];
  const m = Math.hypot(l[0]!, l[1]!, l[2]!);
  return [l[0]! / m, l[1]! / m, l[2]! / m] as const;
})();

/** Length of (light + view), to normalise the half vector. */
const HALF = Math.hypot(LIGHT[0], LIGHT[1], LIGHT[2] + 1);

/* ─────────────────────────────────────────────────────────────────────────
 * Shapes. Each maps u in [0, 1] (along the shape) and v in [-1, 1] (across it)
 * to a point. `ph` is a phase from the seed. `nu`/`nv` are base sample counts.
 * ───────────────────────────────────────────────────────────────────────── */

type Vec = [number, number, number];
interface ShapeDef {
  nu: number;
  nv: number;
  /** Base rotation in radians, about x then y then z. */
  rot: Vec;
  at: (u: number, v: number, ph: number, out: Vec) => void;
}

const PI = Math.PI;

const SHAPES: Record<DotSculptureShape, ShapeDef> = {
  // A twisted band on a check-mark path: a short steep arm, a soft turn, a long low arm. Thin at both ends.
  ribbon: {
    nu: 380,
    nv: 36,
    rot: [0.5, -0.25, 0],
    at(u, v, ph, o) {
      const cx = (u * 2 - 1) * 1.5;
      const cy = 0.75 * Math.hypot(cx + 0.55, 0.22) - 0.35 * cx - 0.5;
      const cz = 0.4 * Math.sin(u * PI + ph);
      const t = 0.5 + u * PI * 1.1 + ph;
      const s = Math.sin(PI * u);
      const w = 0.05 + 0.32 * s * Math.sqrt(s);
      o[0] = cx + Math.sin(t) * w * v * 0.3;
      o[1] = cy + Math.cos(t) * w * v;
      o[2] = cz + Math.sin(t) * w * v;
    },
  },
  // A rippled sheet seen from above, wide in the middle.
  wave: {
    nu: 320,
    nv: 56,
    rot: [-0.95, 0.25, 0.18],
    at(u, v, ph, o) {
      const w = 0.3 + 0.7 * Math.sin(PI * u);
      o[0] = (u * 2 - 1) * 1.5;
      o[1] = v * 0.6 * w + 0.22 * Math.sin(u * PI * 2 + ph);
      o[2] = 0.32 * Math.sin(u * PI * 2.3 + ph + v * 1.3);
    },
  },
  // A section of a thick ring: a dome-like arch.
  arc: {
    nu: 300,
    nv: 48,
    rot: [-0.72, 0.18, 0.1],
    at(u, v, ph, o) {
      const phi = PI * (0.04 + 0.92 * u) + ph * 0.08;
      const r = 0.34 * (0.3 + 0.7 * Math.sin(PI * u));
      const psi = v * PI * 0.55;
      const rr = 1.15 + r * Math.cos(psi);
      o[0] = rr * Math.cos(phi);
      o[1] = rr * Math.sin(phi) - 0.55;
      o[2] = r * Math.sin(psi);
    },
  },
  // A trefoil knot drawn as a tube.
  knot: {
    nu: 520,
    nv: 28,
    rot: [0.5, 0.35, 0.1],
    at(u, v, ph, o) {
      const t = u * PI * 2 + ph;
      // Centre line and its tangent.
      const cx = (Math.sin(t) + 2 * Math.sin(2 * t)) * 0.36;
      const cy = (Math.cos(t) - 2 * Math.cos(2 * t)) * 0.36;
      const cz = -Math.sin(3 * t) * 0.36;
      let tx = Math.cos(t) + 4 * Math.cos(2 * t);
      let ty = -Math.sin(t) + 4 * Math.sin(2 * t);
      let tz = -3 * Math.cos(3 * t);
      const tm = Math.hypot(tx, ty, tz) || 1;
      tx /= tm;
      ty /= tm;
      tz /= tm;
      // Normal = tangent × z, binormal = tangent × normal.
      let nx = ty;
      let ny = -tx;
      const nm = Math.hypot(nx, ny) || 1;
      nx /= nm;
      ny /= nm;
      const bx = -tz * ny;
      const by = tz * nx;
      const bz = tx * ny - ty * nx;
      const psi = v * PI;
      const r = 0.15;
      const c = Math.cos(psi) * r;
      const s = Math.sin(psi) * r;
      o[0] = cx + c * nx + s * bx;
      o[1] = cy + c * ny + s * by;
      o[2] = cz + s * bz;
    },
  },
};

/* ─────────────────────────────────────────────────────────────────────────
 * Helpers
 * ───────────────────────────────────────────────────────────────────────── */

type Rgba = [number, number, number, number];

/** Small seeded PRNG (mulberry32). */
function rng(seed: number) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

let parseCtx: CanvasRenderingContext2D | null = null;

/** Resolve any CSS colour, including `var(--token)`, against `probe`, to RGBA bytes. */
function resolveColor(probe: HTMLElement, css: string): Rgba {
  probe.style.color = css;
  const computed = getComputedStyle(probe).color;
  probe.style.color = "";
  if (!parseCtx) {
    const c = document.createElement("canvas");
    c.width = c.height = 1;
    parseCtx = c.getContext("2d", { willReadFrequently: true });
  }
  if (!parseCtx) return [0, 0, 0, 0];
  parseCtx.clearRect(0, 0, 1, 1);
  parseCtx.fillStyle = computed;
  parseCtx.fillRect(0, 0, 1, 1);
  const d = parseCtx.getImageData(0, 0, 1, 1).data;
  return [d[0] ?? 0, d[1] ?? 0, d[2] ?? 0, (d[3] ?? 0) / 255];
}

/** Call `onChange` when a theme class or `data-theme` changes on `el` or any ancestor, or the OS scheme flips. */
function watchTheme(el: Element, onChange: () => void) {
  const mo = new MutationObserver(onChange);
  for (let n: Element | null = el; n; n = n.parentElement) {
    mo.observe(n, { attributes: true, attributeFilter: ["class", "data-theme"] });
  }
  const mq = window.matchMedia("(prefers-color-scheme: dark)");
  mq.addEventListener("change", onChange);
  return () => {
    mo.disconnect();
    mq.removeEventListener("change", onChange);
  };
}

/** The projected shape on the dot grid. One entry per visible dot. */
interface Dots {
  n: number;
  x: Float32Array;
  y: Float32Array;
  /** Base radius in CSS px. */
  r: Float32Array;
  /** Shading, 0 to 1. */
  shade: Float32Array;
  /** Position along the shape, 0 to 1. */
  u: Float32Array;
  /** Two stable random numbers per dot, for sparkle thresholds. */
  rnd: Float32Array;
  rnd2: Float32Array;
  /** Index into the highlight palette. */
  col: Uint8Array;
  /** Lit strength, 0 to 1. */
  e: Float32Array;
}

function rotate(p: Vec, rot: Vec) {
  const [ax, ay, az] = rot;
  let [x, y, z] = p;
  let c = Math.cos(ax);
  let s = Math.sin(ax);
  [y, z] = [y * c - z * s, y * s + z * c];
  c = Math.cos(ay);
  s = Math.sin(ay);
  [x, z] = [x * c + z * s, -x * s + z * c];
  c = Math.cos(az);
  s = Math.sin(az);
  [x, y] = [x * c - y * s, x * s + y * c];
  p[0] = x;
  p[1] = y;
  p[2] = z;
}

/** Project `shape` onto a dot grid of `pitch` inside `area` of a `width` × `height` box. */
function buildDots(
  shapeName: DotSculptureShape,
  seed: number,
  width: number,
  height: number,
  pitch: number,
  area: readonly number[],
  colors: number,
): Dots {
  const def = SHAPES[shapeName] ?? SHAPES.ribbon;
  const rand = rng(seed * 7919 + 13);
  const ph = (rand() - 0.5) * 1.2;
  const rot: Vec = [def.rot[0] + (rand() - 0.5) * 0.3, def.rot[1] + (rand() - 0.5) * 0.5, def.rot[2] + (rand() - 0.5) * 0.2];

  const [t = 0, r = 0, b = 0, l = 0] = area;
  const ax = l * width;
  const ay = t * height;
  const aw = Math.max(1, width * (1 - l - r));
  const ah = Math.max(1, height * (1 - t - b));

  // Enough samples that neighbours land less than a dot apart.
  const k = Math.max(1, Math.sqrt((aw * ah) / (320 * 260)) * (8 / pitch));
  const nu = Math.ceil(def.nu * k);
  const nv = Math.ceil(def.nv * k);
  const count = nu * nv;
  const px = new Float32Array(count);
  const py = new Float32Array(count);
  const pz = new Float32Array(count);
  const ps = new Float32Array(count);
  const pu = new Float32Array(count);

  const p: Vec = [0, 0, 0];
  const pa: Vec = [0, 0, 0];
  const pb: Vec = [0, 0, 0];
  const eps = 1e-3;
  let minX = Infinity;
  let maxX = -Infinity;
  let minY = Infinity;
  let maxY = -Infinity;
  let minZ = Infinity;
  let maxZ = -Infinity;
  let i = 0;
  for (let iu = 0; iu < nu; iu++) {
    const u = iu / (nu - 1);
    for (let iv = 0; iv < nv; iv++) {
      const v = (iv / (nv - 1)) * 2 - 1;
      def.at(u, v, ph, p);
      def.at(Math.min(1, u + eps), v, ph, pa);
      def.at(u, Math.min(1, v + eps), ph, pb);
      rotate(p, rot);
      rotate(pa, rot);
      rotate(pb, rot);
      // Surface normal from the two partial derivatives.
      const dux = pa[0] - p[0];
      const duy = pa[1] - p[1];
      const duz = pa[2] - p[2];
      const dvx = pb[0] - p[0];
      const dvy = pb[1] - p[1];
      const dvz = pb[2] - p[2];
      const nx = duy * dvz - duz * dvy;
      const ny = duz * dvx - dux * dvz;
      const nz = dux * dvy - duy * dvx;
      const nm = Math.hypot(nx, ny, nz) || 1;
      // Two-sided Lambert, so both faces of a band read as lit.
      const ndl = (nx * LIGHT[0] + ny * LIGHT[1] + nz * LIGHT[2]) / nm;
      // A small highlight where the surface faces the light and the viewer: half-vector (light + view) · normal.
      const ndh = Math.abs((nx * LIGHT[0] + ny * LIGHT[1] + nz * (LIGHT[2] + 1)) / nm) / HALF;
      const lam = Math.min(1, 0.2 + 0.68 * Math.abs(ndl) ** 1.2 + ndh ** 24 * 0.45);
      const f = 3.4 / (3.4 - p[2]);
      const sx = p[0] * f;
      const sy = -p[1] * f;
      px[i] = sx;
      py[i] = sy;
      pz[i] = p[2];
      ps[i] = lam;
      pu[i] = u;
      if (sx < minX) minX = sx;
      if (sx > maxX) maxX = sx;
      if (sy < minY) minY = sy;
      if (sy > maxY) maxY = sy;
      if (p[2] < minZ) minZ = p[2];
      if (p[2] > maxZ) maxZ = p[2];
      i++;
    }
  }

  // Fit the projection into the area. It may run 8% past each side, where dots are dropped, so wide shapes bleed off the edges.
  const scale = Math.min((aw * 1.16) / (maxX - minX || 1), ah / (maxY - minY || 1));
  const ox = ax + aw / 2 - ((minX + maxX) / 2) * scale;
  const oy = ay + ah / 2 - ((minY + maxY) / 2) * scale;
  const cols = Math.ceil(width / pitch);
  const rows = Math.ceil(height / pitch);
  const gx = (width - cols * pitch) / 2;
  const gy = (height - rows * pitch) / 2;
  const cells = cols * rows;
  const zb = new Float32Array(cells).fill(-Infinity);
  const cs = new Float32Array(cells);
  const cu = new Float32Array(cells);
  const zr = maxZ - minZ || 1;
  for (let j = 0; j < count; j++) {
    const cx = Math.floor((px[j]! * scale + ox - gx) / pitch);
    const cy = Math.floor((py[j]! * scale + oy - gy) / pitch);
    if (cx < 0 || cy < 0 || cx >= cols || cy >= rows) continue;
    const c = cy * cols + cx;
    if (pz[j]! > zb[c]!) {
      zb[c] = pz[j]!;
      // Nearer parts are brighter: depth adds a third of the shading.
      cs[c] = ps[j]! * (0.62 + 0.38 * ((pz[j]! - minZ) / zr));
      cu[c] = pu[j]!;
    }
  }

  let n = 0;
  for (let c = 0; c < cells; c++) if (zb[c] !== -Infinity) n++;
  const dots: Dots = {
    n,
    x: new Float32Array(n),
    y: new Float32Array(n),
    r: new Float32Array(n),
    shade: new Float32Array(n),
    u: new Float32Array(n),
    rnd: new Float32Array(n),
    rnd2: new Float32Array(n),
    col: new Uint8Array(n),
    e: new Float32Array(n),
  };
  const dr = rng(seed * 104729 + 7);
  let d = 0;
  for (let c = 0; c < cells; c++) {
    if (zb[c] === -Infinity) continue;
    const s = Math.min(1, cs[c]!);
    dots.x[d] = gx + ((c % cols) + 0.5) * pitch;
    dots.y[d] = gy + (Math.floor(c / cols) + 0.5) * pitch;
    dots.shade[d] = s;
    dots.r[d] = pitch * 0.5 * (0.22 + 0.64 * s);
    dots.u[d] = cu[c]!;
    dots.rnd[d] = dr();
    dots.rnd2[d] = dr();
    const pick = dr();
    dots.col[d] = colors <= 1 || pick < 0.4 ? 0 : 1 + Math.floor(dr() * (colors - 1));
    d++;
  }
  return dots;
}

/** A band of light moving along the shape. */
interface Wave {
  /** Start position along the shape (u). */
  u0: number;
  /** +1 or -1. */
  dir: number;
  /** Clock time it started, in ms. */
  t0: number;
  /** u per ms. */
  speed: number;
  /** Distance it travels before it is gone, in u. */
  len: number;
  /** Peak strength, 0 to 1. */
  peak: number;
  /** Half-width of the band, in u. */
  band: number;
  /** Only dots within this distance (px) of (x, y) light. Infinity for a full sweep. */
  reach: number;
  x: number;
  y: number;
}

/* ─────────────────────────────────────────────────────────────────────────
 * Component
 * ───────────────────────────────────────────────────────────────────────── */

export interface DotSculptureProps extends ComponentProps<"div"> {
  /** The built-in shape to draw. Default `ribbon`. */
  shape?: DotSculptureShape;
  /** Changes the pose, phase and sparkle pattern. The same seed always draws the same frame. */
  seed?: number;
  /**
   * Colours of lit dots. `spectrum` uses the accent and the chart ramp, `accent` uses only the accent, `ink` only
   * makes dots brighter. Resting dots are always ink. Default `spectrum`.
   */
  tone?: DotSculptureTone;
  /** Radius of the lit area around the pointer, in CSS px. Default 72. */
  radius?: number;
  /** Time a lit dot takes to fade back to ink, in ms. Default 900. */
  decay?: number;
  /** Trades dot density for cost. `low` 11px pitch, `medium` 8px, `high` 6px. Default `medium`. */
  quality?: DotSculptureQuality;
  /**
   * Where the shape sits, as [top, right, bottom, left] insets, each a fraction (0 to 1) of the element size.
   * Default `[0.3, 0, 0.12, 0]`: below a title block and above a footer row.
   */
  area?: readonly [number, number, number, number];
  /** Stop the loop and keep the last frame. Pointer and focus do nothing while paused. */
  paused?: boolean;
  /** Change this value to play one sweep along the shape, for example from a replay button. */
  sweepKey?: number | string;
  /** Content shown on top of the shape. It carries the meaning: the canvas is decorative. */
  children?: ReactNode;
}

export function DotSculpture({
  shape = "ribbon",
  seed = 1,
  tone = "spectrum",
  radius = 72,
  decay = 900,
  quality = "medium",
  area = DEFAULT_AREA as unknown as readonly [number, number, number, number],
  paused = false,
  sweepKey,
  className,
  children,
  onPointerEnter,
  onPointerMove,
  onPointerLeave,
  onFocus,
  ...props
}: DotSculptureProps) {
  const rootRef = useRef<HTMLDivElement>(null);
  // The loop runs only while something is lit. This flips on an event and off once at rest, never per frame.
  const [awake, setAwake] = useState(false);
  const opts = useRef({ radius, decay });
  opts.current = { radius, decay };

  const areaKey = area.join(",");
  const state = useRef({
    dots: null as Dots | null,
    key: "",
    base: null as HTMLCanvasElement | null,
    baseDirty: true,
    ink: [0, 0, 0, 1] as Rgba,
    palette: [] as string[],
    pointer: { inside: false, x: 0, y: 0, lastX: -1e4, lastY: -1e4, lastT: -1e4, moved: false },
    waves: [] as Wave[],
    clock: 0,
    asleep: true,
    // Bucket sort scratch for lit dots.
    order: new Int32Array(0),
    counts: new Int32Array(0),
    last: null as Omit<EffectCanvasFrame, "ctx"> | null,
    reduce: false,
    sleep: () => {},
  });
  const colorCount = (TONES[tone] ?? TONES.spectrum).length;
  const geom = useRef({ shape, seed, quality, areaKey, colors: colorCount });
  geom.current = { shape, seed, quality, areaKey, colors: colorCount };

  const draw = useCallback((f: EffectCanvasFrame) => {
    const s = state.current;
    const g = geom.current;
    const o = opts.current;
    const { ctx, width, height, delta, still } = f;
    s.last = { width, height, time: f.time, delta: 0, still };
    if (!width || !height) return;
    const pitch = PITCH[g.quality] ?? PITCH.medium;

    // 1. Rebuild the projection when the size or the shape changes.
    const key = `${g.shape}|${g.seed}|${pitch}|${g.areaKey}|${g.colors}|${Math.round(width)}x${Math.round(height)}`;
    if (key !== s.key || !s.dots) {
      s.key = key;
      s.dots = buildDots(g.shape, g.seed, width, height, pitch, g.areaKey.split(",").map(Number), g.colors);
      s.order = new Int32Array(s.dots.n);
      s.counts = new Int32Array(Math.max(1, g.colors) + 1);
      s.baseDirty = true;
    }
    const dots = s.dots;
    const dpr = ctx.canvas.width / width;

    // 2. The ink layer, drawn once into an offscreen canvas.
    if (s.baseDirty || !s.base || s.base.width !== ctx.canvas.width || s.base.height !== ctx.canvas.height) {
      s.baseDirty = false;
      if (!s.base) s.base = document.createElement("canvas");
      s.base.width = ctx.canvas.width;
      s.base.height = ctx.canvas.height;
      const bctx = s.base.getContext("2d");
      if (bctx) {
        bctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        const [r, gg, b, a] = s.ink;
        bctx.fillStyle = `rgb(${r} ${gg} ${b})`;
        for (let i = 0; i < dots.n; i++) {
          bctx.globalAlpha = a * (0.12 + 0.78 * dots.shade[i]!);
          bctx.beginPath();
          bctx.arc(dots.x[i]!, dots.y[i]!, dots.r[i]!, 0, PI * 2);
          bctx.fill();
        }
      }
    }

    // 3. Update lit strength.
    const e = dots.e;
    let maxE = 0;
    if (!still && delta > 0) {
      s.clock += delta;
      const now = s.clock;
      const fade = Math.exp((-delta * 4) / Math.max(50, o.decay));
      const p = s.pointer;
      const R = Math.max(8, o.radius);
      const R2 = R * R;

      // A pointer that has moved far enough starts a short band from the nearest dot, both ways along the shape.
      if (p.inside && p.moved && dots.n) {
        const far = Math.hypot(p.x - p.lastX, p.y - p.lastY) > R * 0.6;
        if (far && now - p.lastT > 160) {
          let best = -1;
          let bestD = R2 * 2.25;
          for (let i = 0; i < dots.n; i++) {
            const dx = dots.x[i]! - p.x;
            const dy = dots.y[i]! - p.y;
            const d2 = dx * dx + dy * dy;
            if (d2 < bestD) {
              bestD = d2;
              best = i;
            }
          }
          p.lastX = p.x;
          p.lastY = p.y;
          p.lastT = now;
          if (best >= 0) {
            const u0 = dots.u[best]!;
            for (const dir of [1, -1]) {
              s.waves.push({ u0, dir, t0: now, speed: 0.0005, len: 0.22, peak: 0.95, band: 0.025, reach: R * 3, x: p.x, y: p.y });
            }
            if (s.waves.length > 10) s.waves.splice(0, s.waves.length - 10);
          }
        }
        p.moved = false;
      }

      // Live wave fronts, computed once per frame.
      const waves = s.waves;
      for (let w = waves.length - 1; w >= 0; w--) {
        if ((now - waves[w]!.t0) * waves[w]!.speed > waves[w]!.len) waves.splice(w, 1);
      }
      // Sparkle phase: which dots pass the threshold drifts over time, so the lit set shimmers.
      const drift = now * 0.0012;

      for (let i = 0; i < dots.n; i++) {
        let v = e[i]! * fade;
        if (p.inside) {
          const dx = dots.x[i]! - p.x;
          const dy = dots.y[i]! - p.y;
          const d2 = dx * dx + dy * dy;
          if (d2 < R2) {
            let k = 1 - Math.sqrt(d2) / R;
            k *= k;
            const thr = (dots.rnd[i]! * 5.3 + drift) % 1;
            if (k * 1.7 > thr) v = Math.max(v, Math.min(1, k * 1.8));
          }
        }
        for (let w = 0; w < waves.length; w++) {
          const wv = waves[w]!;
          const travelled = (now - wv.t0) * wv.speed;
          const du = Math.abs(dots.u[i]! - (wv.u0 + wv.dir * travelled));
          if (du >= wv.band) continue;
          if (wv.reach !== Infinity) {
            const dx = dots.x[i]! - wv.x;
            const dy = dots.y[i]! - wv.y;
            if (dx * dx + dy * dy > wv.reach * wv.reach) continue;
          }
          const k = (1 - du / wv.band) * wv.peak * (1 - travelled / wv.len);
          if (k > dots.rnd2[i]! * 0.7) v = Math.max(v, k);
        }
        if (v < 0.01) v = 0;
        e[i] = v;
        if (v > maxE) maxE = v;
      }

      // Rest: nothing lit, no pointer, no waves. Stop the loop until the next event.
      if (!p.inside && !waves.length && maxE === 0 && !s.asleep) {
        s.asleep = true;
        s.sleep();
      }
    } else {
      for (let i = 0; i < dots.n; i++) if (e[i]! > maxE) maxE = e[i]!;
    }

    // 4. Paint: the ink layer, then lit dots batched by colour.
    ctx.save();
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.clearRect(0, 0, ctx.canvas.width, ctx.canvas.height);
    if (s.base) ctx.drawImage(s.base, 0, 0);
    ctx.restore();
    if (maxE === 0 || still) return;

    const nb = s.counts.length - 1;
    const counts = s.counts;
    counts.fill(0);
    for (let i = 0; i < dots.n; i++) if (e[i]! > 0) counts[dots.col[i]! + 1]!++;
    for (let b = 1; b <= nb; b++) counts[b]! += counts[b - 1]!;
    const fill = counts.slice(0, nb);
    for (let i = 0; i < dots.n; i++) if (e[i]! > 0) s.order[fill[dots.col[i]!]!++] = i;
    const boost = pitch * 0.16;
    const cap = pitch * 0.47;
    for (let b = 0; b < nb; b++) {
      const from = counts[b]!;
      const to = counts[b + 1]!;
      if (from === to) continue;
      ctx.fillStyle = s.palette[b] ?? "currentColor";
      ctx.beginPath();
      for (let j = from; j < to; j++) {
        const i = s.order[j]!;
        // Colour grows from the centre of the ink dot instead of fading over it, so it stays clean on paper and ink.
        const r = Math.min(cap, (dots.r[i]! + e[i]! * boost) * Math.sqrt(e[i]!));
        if (r < 0.6) continue;
        ctx.moveTo(dots.x[i]! + r, dots.y[i]!);
        ctx.arc(dots.x[i]!, dots.y[i]!, r, 0, PI * 2);
      }
      ctx.fill();
    }
  }, []);

  const canvasRef = useEffectCanvas({ draw, paused: paused || !awake, maxDpr: quality === "low" ? 1 : 2 });

  /** Draw once outside the loop, for a theme or prop change while the loop sleeps. */
  const repaint = useCallback(() => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d");
    const last = state.current.last;
    if (!canvas || !ctx || !last || !last.width) return;
    const dpr = canvas.width / last.width;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    draw({ ctx, ...last, delta: 0 });
  }, [canvasRef, draw]);

  useEffect(() => {
    const s = state.current;
    s.sleep = () => setAwake(false);
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const read = () => {
      s.reduce = mq.matches;
    };
    read();
    mq.addEventListener("change", read);
    return () => mq.removeEventListener("change", read);
  }, []);

  /** Start the loop. Safe to call often. */
  const wake = useCallback(() => {
    const s = state.current;
    if (s.reduce) return;
    s.asleep = false;
    setAwake(true);
  }, []);

  const sweep = useCallback(() => {
    const s = state.current;
    if (s.reduce || paused) return;
    s.waves.push({ u0: -0.06, dir: 1, t0: s.clock, speed: 1 / 1500, len: 1.12, peak: 0.85, band: 0.05, reach: Infinity, x: 0, y: 0 });
    wake();
  }, [paused, wake]);

  // Shape, seed, area or quality changes redraw at once.
  useEffect(() => {
    repaint();
  }, [shape, seed, quality, areaKey, tone, repaint]);

  // Resolve colours now and whenever the theme changes.
  useEffect(() => {
    const root = rootRef.current;
    const canvas = canvasRef.current;
    if (!root || !canvas) return;
    const read = () => {
      const s = state.current;
      s.ink = resolveColor(canvas, "var(--hv-color-fg)");
      s.palette = (TONES[tone] ?? TONES.spectrum).map((c) => {
        const [r, g, b] = resolveColor(canvas, c);
        return `rgb(${r} ${g} ${b})`;
      });
      s.baseDirty = true;
      repaint();
    };
    read();
    return watchTheme(root, read);
  }, [tone, canvasRef, repaint]);

  // A new sweep key plays one sweep. Skip the first render.
  const firstSweep = useRef(true);
  useEffect(() => {
    if (firstSweep.current) {
      firstSweep.current = false;
      return;
    }
    sweep();
  }, [sweepKey, sweep]);

  const toLocal = (ev: PointerEvent<HTMLDivElement>) => {
    const rect = canvasRef.current?.getBoundingClientRect();
    const p = state.current.pointer;
    if (!rect) return;
    p.x = ev.clientX - rect.left;
    p.y = ev.clientY - rect.top;
    p.moved = true;
  };

  return (
    <div
      ref={rootRef}
      data-slot="dot-sculpture"
      data-state={awake ? "active" : "idle"}
      className={cn("relative isolate overflow-hidden", className)}
      onPointerEnter={(ev) => {
        onPointerEnter?.(ev);
        if (paused) return;
        const p = state.current.pointer;
        p.inside = true;
        p.lastX = p.lastY = -1e4;
        toLocal(ev);
        wake();
      }}
      onPointerMove={(ev) => {
        onPointerMove?.(ev);
        if (paused) return;
        state.current.pointer.inside = true;
        toLocal(ev);
        if (state.current.asleep) wake();
      }}
      onPointerLeave={(ev) => {
        onPointerLeave?.(ev);
        state.current.pointer.inside = false;
      }}
      onFocus={(ev: FocusEvent<HTMLDivElement>) => {
        onFocus?.(ev);
        // Keyboard focus only: a pointer click already lights the shape.
        if ((ev.target as HTMLElement).matches?.(":focus-visible")) sweep();
      }}
      {...props}
    >
      <canvas
        ref={canvasRef}
        data-slot="dot-sculpture-canvas"
        aria-hidden
        className="pointer-events-none absolute inset-0 -z-10 size-full"
      />
      {children}
    </div>
  );
}
