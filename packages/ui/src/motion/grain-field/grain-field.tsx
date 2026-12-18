"use client";

import { cn, useEffectCanvas, type EffectCanvasFrame } from "@helvane/core";
import { type ComponentProps, type ReactNode, useCallback, useEffect, useRef } from "react";

/* ─────────────────────────────────────────────────────────────────────────
 * Grain Field
 * An ambient background: soft, low-frequency clouds of the theme's colours
 * drift slowly under a layer of fine film grain. It sits behind content like
 * light through paper.
 *
 * Canvas 2D through the shared `useEffectCanvas` loop. The clouds are drawn
 * at a fraction of the size (1/6 to 1/12) and scaled up with smoothing, so
 * the cost does not grow with the screen. The grain is one small tile made
 * once, then drawn as a pattern at a new offset each frame.
 * ───────────────────────────────────────────────────────────────────────── */

export type GrainFieldQuality = "low" | "medium" | "high";

/** Per-quality cost settings. `scale` is CSS px per cloud pixel, `fps` caps the redraw rate. */
const QUALITY: Record<GrainFieldQuality, { scale: number; fps: number; octaves: 1 | 2 }> = {
  low: { scale: 12, fps: 20, octaves: 1 },
  medium: { scale: 8, fps: 30, octaves: 2 },
  high: { scale: 6, fps: 60, octaves: 2 },
};

/**
 * Default cloud colours, all tokens, so it follows the theme. The noise sits near the middle of the list most of
 * the time, so the middle colour (the accent) leads and the ends show at the edges of the clouds.
 */
const DEFAULT_COLORS = ["var(--hv-color-fg-faint)", "var(--hv-color-accent)", "var(--hv-tone-info-fg)"] as const;

/** Size of one noise cell in CSS px: larger means bigger, softer clouds. */
const CLOUD_SIZE = 280;
/** Side of the pre-made grain tile, in device px. */
const GRAIN_TILE = 128;
/** The grain re-rolls its offset at most this often (film runs at 24fps). */
const GRAIN_MS = 1000 / 24;

/* ─────────────────────────────────────────────────────────────────────────
 * Noise and colour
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

/** 2D value noise over a seeded 256 lattice. Returns 0 to 1. */
function makeNoise(seed: number) {
  const rand = rng(seed);
  const perm = new Uint8Array(512);
  const vals = new Float32Array(256);
  for (let i = 0; i < 256; i++) {
    perm[i] = i;
    vals[i] = rand();
  }
  for (let i = 255; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    const t = perm[i] ?? 0;
    perm[i] = perm[j] ?? 0;
    perm[j] = t;
  }
  for (let i = 0; i < 256; i++) perm[i + 256] = perm[i] ?? 0;
  const at = (x: number, y: number) => vals[perm[(perm[x & 255] ?? 0) + (y & 255)] ?? 0] ?? 0;
  return (x: number, y: number) => {
    const xi = Math.floor(x);
    const yi = Math.floor(y);
    let fx = x - xi;
    let fy = y - yi;
    fx = fx * fx * (3 - 2 * fx);
    fy = fy * fy * (3 - 2 * fy);
    const a = at(xi, yi);
    const b = at(xi + 1, yi);
    const c = at(xi, yi + 1);
    const d = at(xi + 1, yi + 1);
    return a + (b - a) * fx + (c - a) * fy + (a - b - c + d) * fx * fy;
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

/** A tile of monochrome specks in `rgb`, alpha random per device pixel. */
function makeGrainTile(rgb: Rgba) {
  const tile = document.createElement("canvas");
  tile.width = tile.height = GRAIN_TILE;
  const tctx = tile.getContext("2d");
  if (!tctx) return null;
  const img = tctx.createImageData(GRAIN_TILE, GRAIN_TILE);
  const rand = rng(7919);
  for (let i = 0; i < img.data.length; i += 4) {
    const v = rand();
    img.data[i] = rgb[0];
    img.data[i + 1] = rgb[1];
    img.data[i + 2] = rgb[2];
    // Most pixels stay clear; about a third carry a speck. Squaring keeps the grain fine, not muddy.
    const k = (v - 0.66) / 0.34;
    img.data[i + 3] = k > 0 ? Math.round(k * k * 255) : 0;
  }
  tctx.putImageData(img, 0, 0);
  return tile;
}

/* ─────────────────────────────────────────────────────────────────────────
 * Component
 * ───────────────────────────────────────────────────────────────────────── */

export interface GrainFieldProps extends Omit<ComponentProps<"div">, "children"> {
  /**
   * Cloud colours, as any CSS colour. `var(--hv-…)` tokens are read from the element, so the clouds follow the
   * theme. Default: the faint ink, the accent and the info tone. The middle colour shows most.
   */
  colors?: readonly string[];
  /** 1 is normal. The clouds drift very slowly at 1. 0 holds them still but keeps the grain. */
  speed?: number;
  /** Trades detail and frame rate for cost. `low` 1/12 scale at 20fps, `medium` 1/8 at 30fps, `high` 1/6 at 60fps. */
  quality?: GrainFieldQuality;
  /** Stop the loop and keep the last frame. */
  paused?: boolean;
  /** 0 to 1. How strong the clouds are. Default 0.55. */
  intensity?: number;
  /** 0 to 1. Opacity of the film grain. 0 turns it off. Default 0.28. */
  grain?: number;
  /** Changes the cloud shapes. The same seed always gives the same field. */
  seed?: number;
  /** Content shown on top of the field. */
  children?: ReactNode;
}

export function GrainField({
  colors = DEFAULT_COLORS,
  speed = 1,
  quality = "medium",
  paused = false,
  intensity = 0.55,
  grain = 0.28,
  seed = 1,
  className,
  children,
  ...props
}: GrainFieldProps) {
  const rootRef = useRef<HTMLDivElement>(null);
  const opts = useRef({ speed, quality, intensity, grain });
  opts.current = { speed, quality, intensity, grain };

  // Everything the draw needs but React does not: resolved colours, buffers, clocks.
  const state = useRef({
    noise: makeNoise(seed),
    rgba: [] as Rgba[],
    tile: null as HTMLCanvasElement | null,
    pattern: null as CanvasPattern | null,
    small: null as HTMLCanvasElement | null,
    img: null as ImageData | null,
    clock: 0,
    lastDraw: -Infinity,
    lastGrain: -Infinity,
    grainX: 0,
    grainY: 0,
    last: null as Omit<EffectCanvasFrame, "ctx"> | null,
  });

  const draw = useCallback((f: EffectCanvasFrame) => {
    const s = state.current;
    const o = opts.current;
    const q = QUALITY[o.quality] ?? QUALITY.medium;
    const { ctx, width, height, time, delta, still } = f;
    s.last = { width, height, time, delta: 0, still };

    // Clouds drift slowly, so a capped rate looks the same and costs less. A resize (delta 0) always draws.
    if (!still && delta > 0 && time - s.lastDraw < 1000 / q.fps - 1) {
      s.clock += delta * o.speed;
      return;
    }
    s.clock += delta * o.speed;
    s.lastDraw = time;
    const t = (still ? time * o.speed : s.clock) / 1000;

    // 1. Clouds at low resolution.
    const cw = Math.ceil(width / q.scale) + 1;
    const ch = Math.ceil(height / q.scale) + 1;
    if (!s.small) s.small = document.createElement("canvas");
    const small = s.small;
    const sctx = small.getContext("2d");
    if (!sctx) return;
    if (small.width !== cw || small.height !== ch || !s.img) {
      small.width = cw;
      small.height = ch;
      s.img = sctx.createImageData(cw, ch);
    }
    const data = s.img.data;
    const noise = s.noise;
    const stops = s.rgba.length ? s.rgba : [[0, 0, 0, 0] as Rgba];
    const last = stops.length - 1;
    const k = q.scale / CLOUD_SIZE;
    const ax = t * 0.045;
    const ay = t * 0.03;
    for (let y = 0; y < ch; y++) {
      const v = y * k;
      for (let x = 0; x < cw; x++) {
        const u = x * k;
        // Two layers drifting different ways: the clouds change shape as well as move.
        let n = noise(u + ax, v - ay);
        if (q.octaves === 2) n = n * 0.65 + noise(u * 2.1 - ay * 1.4, v * 2.1 + ax * 1.2 + 17.3) * 0.35;
        let d = (n - 0.3) / 0.48;
        d = d <= 0 ? 0 : d >= 1 ? 1 : d * d * (3 - 2 * d);
        const i = (y * cw + x) * 4;
        if (d === 0) {
          data[i + 3] = 0;
          continue;
        }
        // A third, slower field picks where along the colour list this cloud sits.
        // Spread around the middle so the ends of the list show up too.
        const mn = (noise(u * 0.45 + 41.7 - ay * 0.5, v * 0.45 + ax * 0.4) - 0.5) * 1.8 + 0.5;
        const m = (mn <= 0 ? 0 : mn >= 1 ? 1 : mn) * last;
        const a = stops[Math.floor(m)] ?? stops[0]!;
        const b = stops[Math.ceil(m)] ?? a;
        const fm = m - Math.floor(m);
        data[i] = a[0] + (b[0] - a[0]) * fm;
        data[i + 1] = a[1] + (b[1] - a[1]) * fm;
        data[i + 2] = a[2] + (b[2] - a[2]) * fm;
        data[i + 3] = d * o.intensity * (a[3] + (b[3] - a[3]) * fm) * 255;
      }
    }
    sctx.putImageData(s.img, 0, 0);

    ctx.clearRect(0, 0, width, height);
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = "high";
    ctx.drawImage(small, 0, 0, cw * q.scale, ch * q.scale);

    // 2. Film grain, in device pixels so it stays fine on sharp screens.
    if (o.grain > 0 && s.tile) {
      if (!s.pattern) s.pattern = ctx.createPattern(s.tile, "repeat");
      if (s.pattern) {
        if (!still && time - s.lastGrain >= GRAIN_MS) {
          s.lastGrain = time;
          s.grainX = Math.floor(Math.random() * GRAIN_TILE);
          s.grainY = Math.floor(Math.random() * GRAIN_TILE);
        }
        s.pattern.setTransform(new DOMMatrix([1, 0, 0, 1, s.grainX, s.grainY]));
        ctx.save();
        ctx.setTransform(1, 0, 0, 1, 0, 0);
        ctx.globalAlpha = Math.min(1, o.grain);
        ctx.fillStyle = s.pattern;
        ctx.fillRect(0, 0, ctx.canvas.width, ctx.canvas.height);
        ctx.restore();
      }
    }
  }, []);

  const canvasRef = useEffectCanvas({ draw, paused, maxDpr: quality === "low" ? 1 : 2 });

  /** Draw once outside the loop, for a theme or prop change while paused or still. */
  const repaint = useCallback(() => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d");
    const last = state.current.last;
    if (!canvas || !ctx || !last || !last.width) return;
    const dpr = canvas.width / last.width;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    draw({ ctx, ...last, delta: 0 });
  }, [canvasRef, draw]);

  // Seed changes rebuild the noise.
  useEffect(() => {
    state.current.noise = makeNoise(seed);
    repaint();
  }, [seed, repaint]);

  // Resolve colours now and whenever the theme changes.
  const colorKey = colors.join("|");
  useEffect(() => {
    const root = rootRef.current;
    const canvas = canvasRef.current;
    if (!root || !canvas) return;
    const read = () => {
      const s = state.current;
      s.rgba = colorKey.split("|").map((c) => resolveColor(canvas, c));
      s.tile = makeGrainTile(resolveColor(canvas, "var(--hv-color-fg)"));
      s.pattern = null;
      repaint();
    };
    read();
    return watchTheme(root, read);
  }, [colorKey, canvasRef, repaint]);

  // Prop changes show at once even while paused.
  useEffect(() => {
    if (paused) repaint();
  }, [paused, intensity, grain, quality, repaint]);

  return (
    <div ref={rootRef} data-slot="grain-field" className={cn("relative isolate overflow-hidden", className)} {...props}>
      <canvas
        ref={canvasRef}
        data-slot="grain-field-canvas"
        aria-hidden
        className="pointer-events-none absolute inset-0 -z-10 size-full"
      />
      {children}
    </div>
  );
}
