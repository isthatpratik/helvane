"use client";

import { cn, useEffectCanvas, type EffectCanvasFrame } from "@helvane/core";
import { type ComponentProps, type CSSProperties, type ReactNode, useCallback, useEffect, useRef } from "react";

/* ─────────────────────────────────────────────────────────────────────────
 * Route Grid
 * A dot grid where signals travel like traces on a circuit board. Each pulse
 * leaves a port, runs along the grid lines, turns only at right angles,
 * lights the dots it passes and leaves a fading trail. The same `seed`
 * always routes the same way.
 *
 * The dots are a CSS background (no cost per frame). The canvas draws only
 * the pulses, through the shared `useEffectCanvas` loop. The simulation
 * moves in whole grid steps, so its routes do not depend on the frame rate.
 * ───────────────────────────────────────────────────────────────────────── */

export type RouteGridQuality = "low" | "medium" | "high";

/** Per-quality cost settings. `fps` caps the redraw rate, `glow` adds a soft head and dot halos. */
const QUALITY: Record<RouteGridQuality, { fps: number; glow: boolean }> = {
  low: { fps: 30, glow: false },
  medium: { fps: 60, glow: false },
  high: { fps: 60, glow: true },
};

const DEFAULT_COLORS = ["var(--hv-color-accent)"] as const;

/** ms for one grid step at speed 1. */
const STEP_MS = 120;
/** How long a trail segment and a lit dot take to fade, in ms at speed 1. */
const FADE_MS = 1100;
/** Trail ring size in nodes. Must hold FADE_MS / STEP_MS nodes with room to spare. */
const TRAIL_CAP = 24;
/** Chance to turn at each node, out of 1. */
const TURN = 0.26;
/** With `interactive`, chance to pick the turn that heads for the pointer. */
const SEEK = 0.7;
/** Steps a pulse lives: min and spread. */
const LIFE = [10, 22] as const;
/** Rest between a pulse fading and the next one leaving, ms: min and spread. */
const REST = [250, 1400] as const;

/* ─────────────────────────────────────────────────────────────────────────
 * Helpers
 * ───────────────────────────────────────────────────────────────────────── */

type Rgb = [number, number, number];

function mulberry(seed: number) {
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

/** A soft round glow in `rgb`, drawn once and stamped with drawImage. */
function makeGlow([r, g, b]: Rgb) {
  const size = 32;
  const c = document.createElement("canvas");
  c.width = c.height = size;
  const g2 = c.getContext("2d");
  if (!g2) return null;
  const grad = g2.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);
  grad.addColorStop(0, `rgb(${r} ${g} ${b} / 0.55)`);
  grad.addColorStop(1, `rgb(${r} ${g} ${b} / 0)`);
  g2.fillStyle = grad;
  g2.fillRect(0, 0, size, size);
  return c;
}

/* ─────────────────────────────────────────────────────────────────────────
 * Simulation
 * ───────────────────────────────────────────────────────────────────────── */

interface Pulse {
  rand: () => number;
  /** Node the pulse last reached. */
  x: number;
  y: number;
  dx: number;
  dy: number;
  /** 0 to 1 along the step to the next node. */
  progress: number;
  life: number;
  /** ms left to rest before leaving a port. Below 0 means running. */
  rest: number;
  alive: boolean;
  color: number;
  /** Ring of visited nodes: x, y, sim time. */
  trail: Float64Array;
  head: number;
  count: number;
}

interface Sim {
  cols: number;
  rows: number;
  ports: [number, number][];
  pulses: Pulse[];
  /** Simulation clock in ms, speed applied. */
  now: number;
}

const DIRS: [number, number][] = [
  [1, 0],
  [0, 1],
  [-1, 0],
  [0, -1],
];

function makeSim(seed: number, cols: number, rows: number, density: number, colorCount: number): Sim {
  const rand = mulberry(seed * 9973 + 17);
  const portCount = Math.max(3, Math.ceil(density * 0.75));
  const ports: [number, number][] = [];
  for (let i = 0; i < portCount; i++) {
    // Keep ports one node in from the edge, so pulses leave into the field.
    ports.push([1 + Math.floor(rand() * Math.max(1, cols - 2)), 1 + Math.floor(rand() * Math.max(1, rows - 2))]);
  }
  const pulses: Pulse[] = [];
  for (let i = 0; i < density; i++) {
    pulses.push({
      rand: mulberry(seed * 7919 + i * 104729 + 1),
      x: 0,
      y: 0,
      dx: 1,
      dy: 0,
      progress: 0,
      life: 0,
      rest: (i / Math.max(1, density)) * REST[1],
      alive: false,
      color: i % Math.max(1, colorCount),
      trail: new Float64Array(TRAIL_CAP * 3),
      head: 0,
      count: 0,
    });
  }
  return { cols, rows, ports, pulses, now: 0 };
}

function record(p: Pulse, now: number) {
  const i = p.head * 3;
  p.trail[i] = p.x;
  p.trail[i + 1] = p.y;
  p.trail[i + 2] = now;
  p.head = (p.head + 1) % TRAIL_CAP;
  p.count = Math.min(TRAIL_CAP, p.count + 1);
}

function inside(s: Sim, x: number, y: number) {
  return x >= 0 && y >= 0 && x < s.cols && y < s.rows;
}

/** Pick the next direction at a node: straight, or a right-angle turn. Never back. */
function choose(s: Sim, p: Pulse, target: [number, number] | null) {
  const straight: [number, number] = [p.dx, p.dy];
  const left: [number, number] = [p.dy, -p.dx];
  const right: [number, number] = [-p.dy, p.dx];
  const r = p.rand();
  const r2 = p.rand();
  if (target && r < SEEK) {
    const dist = ([dx, dy]: [number, number]) => Math.abs(target[0] - p.x - dx) + Math.abs(target[1] - p.y - dy);
    const best = [straight, left, right].sort((a, b) => dist(a) - dist(b))[0] ?? straight;
    if (inside(s, p.x + best[0], p.y + best[1])) return best;
  }
  let next = r2 < TURN ? (r2 < TURN / 2 ? left : right) : straight;
  if (!inside(s, p.x + next[0], p.y + next[1])) {
    // At the edge: turn along it instead of running off.
    next = inside(s, p.x + left[0], p.y + left[1]) ? left : right;
  }
  return next;
}

function spawn(s: Sim, p: Pulse, target: [number, number] | null) {
  const port = s.ports[Math.floor(p.rand() * s.ports.length)] ?? [0, 0];
  p.x = Math.min(port[0], s.cols - 1);
  p.y = Math.min(port[1], s.rows - 1);
  let dir = DIRS[Math.floor(p.rand() * 4)] ?? DIRS[0]!;
  if (target) {
    const ddx = target[0] - p.x;
    const ddy = target[1] - p.y;
    dir = Math.abs(ddx) > Math.abs(ddy) ? [Math.sign(ddx) || 1, 0] : [0, Math.sign(ddy) || 1];
  }
  p.dx = dir[0];
  p.dy = dir[1];
  p.progress = 0;
  p.life = LIFE[0] + Math.floor(p.rand() * LIFE[1]);
  p.alive = true;
  p.count = 0;
  record(p, s.now);
}

/** Advance the simulation by `ms` (speed already applied). */
function step(s: Sim, ms: number, target: [number, number] | null) {
  s.now += ms;
  for (const p of s.pulses) {
    if (!p.alive) {
      p.rest -= ms;
      if (p.rest <= 0) spawn(s, p, target);
      continue;
    }
    p.progress += ms / STEP_MS;
    while (p.alive && p.progress >= 1) {
      p.progress -= 1;
      p.x += p.dx;
      p.y += p.dy;
      record(p, s.now);
      p.life -= 1;
      if (p.life <= 0 || !inside(s, p.x, p.y)) {
        p.alive = false;
        p.rest = REST[0] + p.rand() * REST[1];
        break;
      }
      const [dx, dy] = choose(s, p, target);
      p.dx = dx;
      p.dy = dy;
    }
  }
}

/* ─────────────────────────────────────────────────────────────────────────
 * Component
 * ───────────────────────────────────────────────────────────────────────── */

export interface RouteGridProps extends Omit<ComponentProps<"div">, "children"> {
  /** Pulse colours, as any CSS colour. Pulses take them in turn. Default: the accent token. */
  colors?: readonly string[];
  /** 1 is normal: one grid step every 120ms. */
  speed?: number;
  /** `low` caps at 30fps and drops the glow, `medium` runs at full rate, `high` adds a soft glow. */
  quality?: RouteGridQuality;
  /** Stop the loop and keep the last frame. */
  paused?: boolean;
  /** Same seed, same ports and routes. */
  seed?: number;
  /** Grid spacing in CSS px. Default 24. */
  pitch?: number;
  /** Number of pulses on the grid at once. Default 6. */
  density?: number;
  /** New pulses leave toward the pointer and tend to turn toward it. */
  interactive?: boolean;
  /** Width of the faded border in CSS px. 0 turns the fade off. Default 64. */
  fade?: number;
  /** Content shown on top of the grid. */
  children?: ReactNode;
}

export function RouteGrid({
  colors = DEFAULT_COLORS,
  speed = 1,
  quality = "medium",
  paused = false,
  seed = 1,
  pitch = 24,
  density = 6,
  interactive = false,
  fade = 64,
  className,
  style,
  children,
  ...props
}: RouteGridProps) {
  const rootRef = useRef<HTMLDivElement>(null);
  const opts = useRef({ speed, quality, seed, pitch, density });
  opts.current = { speed, quality, seed, pitch, density };

  const state = useRef({
    sim: null as Sim | null,
    simKey: "",
    rgb: [] as Rgb[],
    glows: [] as (HTMLCanvasElement | null)[],
    pointer: null as [number, number] | null,
    lastDraw: -Infinity,
    last: null as Omit<EffectCanvasFrame, "ctx"> | null,
  });

  const draw = useCallback((f: EffectCanvasFrame) => {
    const s = state.current;
    const o = opts.current;
    const q = QUALITY[o.quality] ?? QUALITY.medium;
    const { ctx, width, height, time, delta, still } = f;
    s.last = { width, height, time, delta: 0, still };

    const cols = Math.max(2, Math.floor(width / o.pitch));
    const rows = Math.max(2, Math.floor(height / o.pitch));
    const colorCount = Math.max(1, s.rgb.length);
    const key = `${o.seed}:${cols}:${rows}:${o.density}:${colorCount}`;
    if (s.simKey !== key || !s.sim || still) {
      s.sim = makeSim(o.seed, cols, rows, Math.max(0, Math.round(o.density)), colorCount);
      s.simKey = key;
      // A still frame shows the routes as they stand after `time`, run in fixed steps.
      if (still) for (let t = 0; t < time; t += 16) step(s.sim, 16, null);
    }
    const sim = s.sim;

    if (!still && delta > 0) {
      step(sim, delta * Math.max(0, o.speed), s.pointer);
      if (time - s.lastDraw < 1000 / q.fps - 1) return;
    }
    s.lastDraw = time;

    ctx.clearRect(0, 0, width, height);
    const fadeMs = FADE_MS / Math.max(0.25, o.speed);
    const half = o.pitch / 2;
    // Node centres sit on a half pixel, so the 3px dots and thin lines land on whole pixels at 1x and at 2x.
    const px = (n: number) => Math.floor(n * o.pitch + half) + 0.5;
    ctx.lineWidth = 1.25;
    ctx.lineCap = "square";

    for (const p of sim.pulses) {
      if (!p.count) continue;
      const [r, g, b] = s.rgb[p.color] ?? s.rgb[0] ?? [128, 128, 128];
      const glow = q.glow ? (s.glows[p.color] ?? null) : null;
      // Trail: oldest node first. Each segment fades with the age of its newer end.
      let prevX = Number.NaN;
      let prevY = Number.NaN;
      for (let k = p.count - 1; k >= 0; k--) {
        const i = ((p.head - 1 - k + TRAIL_CAP * 2) % TRAIL_CAP) * 3;
        const nx = p.trail[i] ?? 0;
        const ny = p.trail[i + 1] ?? 0;
        const age = sim.now - (p.trail[i + 2] ?? 0);
        const a = 1 - age / fadeMs;
        const x = px(nx);
        const y = px(ny);
        if (a > 0) {
          if (!Number.isNaN(prevX)) {
            ctx.strokeStyle = `rgb(${r} ${g} ${b} / ${a * 0.7})`;
            ctx.beginPath();
            ctx.moveTo(prevX, prevY);
            ctx.lineTo(x, y);
            ctx.stroke();
          }
          // The dot this pulse lit, fading back into the grid.
          if (glow && a > 0.4) ctx.globalAlpha = a * 0.5;
          if (glow && a > 0.4) ctx.drawImage(glow, x - 6, y - 6, 12, 12);
          ctx.globalAlpha = 1;
          ctx.fillStyle = `rgb(${r} ${g} ${b} / ${a})`;
          ctx.fillRect(x - 1.5, y - 1.5, 3, 3);
        }
        prevX = x;
        prevY = y;
      }
      if (!p.alive) continue;
      // Head: between the last node and the next one.
      const hx = px(p.x + p.dx * p.progress);
      const hy = px(p.y + p.dy * p.progress);
      ctx.strokeStyle = `rgb(${r} ${g} ${b} / 0.7)`;
      ctx.beginPath();
      ctx.moveTo(px(p.x), px(p.y));
      ctx.lineTo(hx, hy);
      ctx.stroke();
      if (glow) ctx.drawImage(glow, hx - 12, hy - 12, 24, 24);
      ctx.fillStyle = `rgb(${r} ${g} ${b})`;
      ctx.fillRect(hx - 2, hy - 2, 4, 4);
    }
  }, []);

  const canvasRef = useEffectCanvas({ draw, paused });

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

  const colorKey = colors.join("|");
  useEffect(() => {
    const root = rootRef.current;
    const canvas = canvasRef.current;
    if (!root || !canvas) return;
    const read = () => {
      const s = state.current;
      s.rgb = colorKey.split("|").map((c) => resolveColor(canvas, c));
      s.glows = s.rgb.map(makeGlow);
      repaint();
    };
    read();
    return watchTheme(root, read);
  }, [colorKey, canvasRef, repaint]);

  useEffect(() => {
    repaint();
  }, [seed, pitch, density, quality, repaint]);

  // Pointer tracking writes to a ref only: no React state per move.
  useEffect(() => {
    const root = rootRef.current;
    if (!root || !interactive) return;
    const move = (e: PointerEvent) => {
      const rect = root.getBoundingClientRect();
      const p = opts.current.pitch;
      state.current.pointer = [Math.floor((e.clientX - rect.left) / p), Math.floor((e.clientY - rect.top) / p)];
    };
    const leave = () => {
      state.current.pointer = null;
    };
    // A lifted finger sends no `pointerleave` on some browsers: clear the target when a touch ends.
    const up = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") leave();
    };
    root.addEventListener("pointermove", move, { passive: true });
    root.addEventListener("pointerleave", leave);
    root.addEventListener("pointerup", up);
    root.addEventListener("pointercancel", leave);
    return () => {
      root.removeEventListener("pointermove", move);
      root.removeEventListener("pointerleave", leave);
      root.removeEventListener("pointerup", up);
      root.removeEventListener("pointercancel", leave);
      state.current.pointer = null;
    };
  }, [interactive]);

  const edge = fade > 0 ? `transparent, black ${fade}px, black calc(100% - ${fade}px), transparent` : null;
  const layerStyle: CSSProperties = {
    ["--hv-dots-size" as string]: `${pitch}px`,
    ...(edge && {
      maskImage: `linear-gradient(to right, ${edge}), linear-gradient(to bottom, ${edge})`,
      maskComposite: "intersect",
    }),
  };

  return (
    <div
      ref={rootRef}
      data-slot="route-grid"
      className={cn("relative isolate overflow-hidden", className)}
      style={style}
      {...props}
    >
      <div
        data-slot="route-grid-layer"
        aria-hidden
        className="bg-dots pointer-events-none absolute inset-0 -z-10"
        style={layerStyle}
      >
        <canvas ref={canvasRef} data-slot="route-grid-canvas" className="absolute inset-0 size-full" />
      </div>
      {children}
    </div>
  );
}
