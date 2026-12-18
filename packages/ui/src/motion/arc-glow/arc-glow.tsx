"use client";

import { cn, useEffectCanvas, type EffectCanvasFrame } from "@helvane/core";
import { type ComponentProps, type ReactNode, useCallback, useEffect, useRef } from "react";

/* ─────────────────────────────────────────────────────────────────────────
 * Arc Glow
 * A hero backdrop: one wide arc of light, like a sunrise seen through a
 * screen. The arc is built from a grid of small squares whose size and
 * strength follow the light, and it breathes slowly.
 *
 * Canvas 2D through the shared `useEffectCanvas` loop. The shape of the arc
 * is worked out once per size; each frame only scales it. Squares are drawn
 * in a few batches by strength, so the cost is a handful of fills.
 * ───────────────────────────────────────────────────────────────────────── */

export type ArcGlowQuality = "low" | "medium" | "high";

/** Per-quality cost settings. `pitch` is CSS px between squares, `fps` caps the redraw rate. */
const QUALITY: Record<ArcGlowQuality, { pitch: number; fps: number }> = {
  low: { pitch: 11, fps: 20 },
  medium: { pitch: 8, fps: 30 },
  high: { pitch: 6, fps: 60 },
};

/** Strength steps. Each step is one batched fill. */
const LEVELS = 12;
/** One breath, in seconds at speed 1. */
const BREATH_S = 8;

type Rgb = [number, number, number];

let parseCtx: CanvasRenderingContext2D | null = null;

/** Resolve any CSS colour, including `var(--token)`, against `probe`, to an RGB triplet. */
function resolveColor(probe: HTMLElement, css: string): Rgb {
  probe.style.color = css;
  const computed = getComputedStyle(probe).color;
  probe.style.color = "";
  if (!parseCtx) {
    const c = document.createElement("canvas");
    c.width = c.height = 1;
    parseCtx = c.getContext("2d", { willReadFrequently: true });
  }
  if (!parseCtx) return [0, 0, 0];
  parseCtx.clearRect(0, 0, 1, 1);
  parseCtx.fillStyle = computed;
  parseCtx.fillRect(0, 0, 1, 1);
  const d = parseCtx.getImageData(0, 0, 1, 1).data;
  return [d[0] ?? 0, d[1] ?? 0, d[2] ?? 0];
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

const smooth = (a: number, b: number, v: number) => {
  const t = Math.min(1, Math.max(0, (v - a) / (b - a)));
  return t * t * (3 - 2 * t);
};

/** The arc's shape for one canvas size: per cell, the rim light, the inner haze and a phase for the shimmer. */
interface Field {
  key: string;
  cols: number;
  rows: number;
  x0: number;
  rim: Float32Array;
  haze: Float32Array;
  phase: Float32Array;
  level: Uint8Array;
}

function buildField(width: number, height: number, pitch: number, apex: number): Field {
  // A whole number of columns each side of the centre, so the arc is symmetric.
  const side = Math.ceil(width / 2 / pitch);
  const cols = side * 2 + 1;
  const rows = Math.ceil(height / pitch) + 1;
  const x0 = width / 2 - side * pitch;
  const cx = width / 2;
  // The circle is wide enough to leave a wide box at the sides. In a tall, narrow box it stays a dome:
  // the radius never passes 62% of the width. Its top sits `apex` of the way down.
  const radius = Math.min(Math.max(width * 0.42, height * 0.7), width * 0.62);
  const cy = height * apex + radius;
  const band = radius * 0.07;
  const rim = new Float32Array(cols * rows);
  const haze = new Float32Array(cols * rows);
  const phase = new Float32Array(cols * rows);
  for (let j = 0; j < rows; j++) {
    for (let i = 0; i < cols; i++) {
      const x = x0 + i * pitch;
      const y = j * pitch;
      const d = Math.hypot(x - cx, y - cy);
      // 1 at the top of the arc, 0 level with the centre of the circle.
      const lift = (cy - y) / radius;
      const fall = smooth(0.05, 0.8, lift);
      const off = (d - radius) / band;
      // The rim is sharp outside and soft inside, like light behind a horizon.
      const edge = off > 0 ? Math.exp(-off * off * 1.6) : Math.exp(-off * off * 0.28);
      const inside = d < radius ? Math.exp(-(((radius - d) / (radius * 0.5)) ** 2)) : 0;
      const q = j * cols + i;
      rim[q] = edge * fall;
      haze[q] = inside * fall * 0.24;
      phase[q] = Math.atan2(y - cy, x - cx) * 5;
    }
  }
  return { key: `${width}|${height}|${pitch}|${apex}`, cols, rows, x0, rim, haze, phase, level: new Uint8Array(cols * rows) };
}

export interface ArcGlowProps extends Omit<ComponentProps<"div">, "children" | "color"> {
  /** Colour of the light, as any CSS colour. `var(--hv-…)` tokens follow the theme. Default the accent. */
  color?: string;
  /** 1 is normal: one slow breath about every 8 seconds. 0 holds it still. */
  speed?: number;
  /** Trades detail and frame rate for cost. `low` 11px squares at 20fps, `medium` 8px at 30fps, `high` 6px at 60fps. */
  quality?: ArcGlowQuality;
  /** Stop the loop and keep the last frame. */
  paused?: boolean;
  /** 0 to 1. How strong the light is. Default 0.9. */
  intensity?: number;
  /** Where the top of the arc sits, as a share of the height from the top. Default 0.12. */
  apex?: number;
  /** Content shown on top of the glow. */
  children?: ReactNode;
}

export function ArcGlow({
  color = "var(--hv-color-accent)",
  speed = 1,
  quality = "medium",
  paused = false,
  intensity = 0.9,
  apex = 0.12,
  className,
  children,
  ...props
}: ArcGlowProps) {
  const rootRef = useRef<HTMLDivElement>(null);
  const opts = useRef({ speed, quality, intensity, apex });
  opts.current = { speed, quality, intensity, apex };

  const state = useRef({
    rgb: [0, 0, 0] as Rgb,
    field: null as Field | null,
    clock: 0,
    lastDraw: -Infinity,
    last: null as Omit<EffectCanvasFrame, "ctx"> | null,
  });

  const draw = useCallback((f: EffectCanvasFrame) => {
    const s = state.current;
    const o = opts.current;
    const q = QUALITY[o.quality] ?? QUALITY.medium;
    const { ctx, width, height, time, delta, still } = f;
    s.last = { width, height, time, delta: 0, still };

    // The breath is slow, so a capped rate looks the same and costs less. A resize (delta 0) always draws.
    s.clock += delta * o.speed;
    if (!still && delta > 0 && time - s.lastDraw < 1000 / q.fps - 1) return;
    s.lastDraw = time;

    const key = `${width}|${height}|${q.pitch}|${o.apex}`;
    if (!s.field || s.field.key !== key) s.field = buildField(width, height, q.pitch, o.apex);
    const { cols, rows, x0, rim, haze, phase, level } = s.field;

    const t = ((still ? time * o.speed : s.clock) / 1000 / BREATH_S) * Math.PI * 2;
    // The breath ends where it began: a plain sine. The rim and the haze are a quarter turn apart.
    const breathRim = 0.82 + 0.18 * Math.sin(t);
    const breathHaze = 0.75 + 0.25 * Math.sin(t - Math.PI / 2);
    const gain = Math.min(1, Math.max(0, o.intensity));

    for (let i = 0; i < level.length; i++) {
      const r = rim[i] ?? 0;
      const h = haze[i] ?? 0;
      if (r + h < 0.02) {
        level[i] = 0;
        continue;
      }
      // A faint shimmer runs along the rim. Whole turns of `t`, so it loops with the breath.
      const shimmer = 0.9 + 0.1 * Math.sin((phase[i] ?? 0) - t * 2);
      const v = (r * breathRim * shimmer + h * breathHaze) * gain;
      level[i] = v >= 1 ? LEVELS : Math.round(v * LEVELS);
    }

    ctx.clearRect(0, 0, width, height);
    ctx.fillStyle = `rgb(${s.rgb[0]} ${s.rgb[1]} ${s.rgb[2]})`;
    const p = q.pitch;
    for (let l = 1; l <= LEVELS; l++) {
      const k = l / LEVELS;
      // Stronger light: larger and more solid squares. The gap never closes, so the grid always shows.
      const size = Math.max(1, Math.round((0.3 + 0.55 * k) * p));
      const inset = (p - size) / 2;
      ctx.globalAlpha = 0.08 + 0.92 * k * k;
      ctx.beginPath();
      for (let j = 0; j < rows; j++) {
        const row = j * cols;
        for (let i = 0; i < cols; i++) {
          if (level[row + i] !== l) continue;
          ctx.rect(Math.round(x0 + i * p - p / 2 + inset), Math.round(j * p - p / 2 + inset), size, size);
        }
      }
      ctx.fill();
    }
    ctx.globalAlpha = 1;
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

  // Resolve the colour now and whenever the theme changes.
  useEffect(() => {
    const root = rootRef.current;
    const canvas = canvasRef.current;
    if (!root || !canvas) return;
    const read = () => {
      state.current.rgb = resolveColor(canvas, color);
      repaint();
    };
    read();
    return watchTheme(root, read);
  }, [color, canvasRef, repaint]);

  // Prop changes show at once even while paused or still.
  useEffect(() => {
    repaint();
  }, [paused, intensity, quality, apex, repaint]);

  return (
    <div ref={rootRef} data-slot="arc-glow" className={cn("relative isolate overflow-hidden", className)} {...props}>
      <canvas
        ref={canvasRef}
        data-slot="arc-glow-canvas"
        aria-hidden
        className="pointer-events-none absolute inset-0 -z-10 size-full"
      />
      {children}
    </div>
  );
}
