"use client";

import { cn } from "@helvane/core";
import { type ComponentProps, type CSSProperties, useEffect, useRef } from "react";

/* ─────────────────────────────────────────────────────────────────────────
 * Types
 * ───────────────────────────────────────────────────────────────────────── */

/**
 * Light for one dot at one moment, from 0 (dim) to 1 (lit).
 * `x` and `y` are whole numbers from 0 to `size - 1`, with 0,0 at the top left. `t` is in seconds.
 * The function must be pure and cheap: it runs for every dot on every frame.
 */
export type DotPattern = (x: number, y: number, t: number, size: number) => number;

export type DotPatternName = "sweep" | "pulse" | "spiral" | "scan" | "thinking";

export interface DotMatrixLoaderProps extends Omit<ComponentProps<"span">, "children" | "color"> {
  /** Dots per side, from 3 to 7. Default 5. */
  size?: number;
  /** A built-in pattern name or your own function. Default "sweep". */
  pattern?: DotPatternName | DotPattern;
  /** Speed multiplier. 2 is twice as fast. Default 1. */
  speed?: number;
  /** Dot size: sm 3px, md 4px, lg 6px, with gaps to match. Default "md". */
  scale?: "sm" | "md" | "lg";
  /** Any CSS colour. Defaults to `currentColor`, so the loader takes the text colour around it. */
  color?: string;
  /** What is loading, for screen readers, e.g. "Loading deploy logs". Default "Loading". */
  label?: string;
}

/* ─────────────────────────────────────────────────────────────────────────
 * Constants
 * ───────────────────────────────────────────────────────────────────────── */

const SIZE = { min: 3, max: 7 } as const;

/** Unlit dots stay faintly visible, so the grid reads as one shape. */
const LIGHT = { floor: 0.14, shrink: 0.35 } as const;

/** A new `pattern` fades in over the old one for this long, in ms, so the dots never jump. */
const BLEND_MS = 300;

/** With reduced motion, the pattern keeps moving at a quarter speed and dots do not scale. */
const REDUCED_SPEED = 0.25;

const SCALE = {
  sm: { dot: "size-0.75", gap: "gap-0.5" },
  md: { dot: "size-1", gap: "gap-0.75" },
  lg: { dot: "size-1.5", gap: "gap-1" },
} as const;

/* ─────────────────────────────────────────────────────────────────────────
 * Patterns
 * Every pattern repeats exactly, so each loop ends where it began.
 * ───────────────────────────────────────────────────────────────────────── */

const TAU = Math.PI * 2;
const frac = (n: number) => n - Math.floor(n);
/** A soft peak: 1 at phase 0, falling to 0 by a quarter turn either side. */
const peak = (phase: number, sharpness: number) => Math.max(0, Math.cos(TAU * phase)) ** sharpness;
/** Same dot, same number, every time: gives each dot its own steady offset. */
const hash = (x: number, y: number) => frac(Math.sin(x * 12.9898 + y * 78.233) * 43758.5453);

export const DOT_PATTERNS: Record<DotPatternName, DotPattern> = {
  /** A soft diagonal band, top left to bottom right. */
  sweep: (x, y, t, size) => peak(t * 0.8 - (x + y) / (2 * (size - 1)) / 1.6, 3),
  /** Rings that open from the centre. */
  pulse: (x, y, t, size) => {
    const c = (size - 1) / 2;
    const r = Math.hypot(x - c, y - c) / Math.hypot(c, c);
    return peak(t * 0.7 - r * 0.6, 4);
  },
  /** A short trail that circles the centre. */
  spiral: (x, y, t, size) => {
    const c = (size - 1) / 2;
    if (x === c && y === c) return 0.5 + 0.5 * Math.cos(TAU * t * 0.9);
    const angle = frac(Math.atan2(y - c, x - c) / TAU + Math.hypot(x - c, y - c) / (size * 2));
    return (1 - frac(angle - t * 0.9)) ** 4;
  },
  /** A line that moves down and back up. */
  scan: (_x, y, t, size) => {
    const row = (1 - Math.abs(1 - 2 * frac(t * 0.5))) * (size - 1);
    return Math.max(0, 1 - Math.abs(y - row)) ** 1.5;
  },
  /** Dots that light up one by one, out of step, like a slow thought. */
  thinking: (x, y, t) => peak(t * (0.45 + hash(y, x) * 0.2) + hash(x, y), 6),
};

/* ─────────────────────────────────────────────────────────────────────────
 * DotMatrixLoader
 *
 * The dots are plain DOM nodes. One requestAnimationFrame loop writes their
 * opacity and scale straight to `style`, so React never re-renders per frame.
 * The loop stops while the loader is off-screen or the tab is hidden.
 * ───────────────────────────────────────────────────────────────────────── */

export function DotMatrixLoader({
  size = 5,
  pattern = "sweep",
  speed = 1,
  scale = "md",
  color,
  label = "Loading",
  className,
  style,
  ...props
}: DotMatrixLoaderProps) {
  const n = Math.round(Math.min(SIZE.max, Math.max(SIZE.min, size)));
  const rootRef = useRef<HTMLSpanElement>(null);
  const settingsRef = useRef({ pattern, speed });
  settingsRef.current = { pattern, speed };
  const { dot, gap } = SCALE[scale];

  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;
    const dots = Array.from(root.querySelectorAll<HTMLElement>("[data-slot=dot-matrix-loader-dot]"));
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)");
    let raf = 0;
    let last = 0;
    let time = 0;
    let onScreen = false;
    // For the cross-fade when `pattern` changes: the light each dot had, and when the change began.
    const shown = new Float32Array(dots.length);
    const from = new Float32Array(dots.length);
    let current = settingsRef.current.pattern;
    let blendStart = -Infinity;

    const paint = () => {
      const { pattern: p } = settingsRef.current;
      const fn = typeof p === "function" ? p : DOT_PATTERNS[p];
      const still = reduce.matches;
      const now = performance.now();
      if (p !== current) {
        current = p;
        from.set(shown);
        blendStart = now;
      }
      const k = Math.min(1, (now - blendStart) / BLEND_MS);
      // Ease out: most of the change comes early.
      const mix = 1 - (1 - k) ** 3;
      for (let i = 0; i < dots.length; i++) {
        const el = dots[i];
        if (!el) continue;
        const raw = fn(i % n, Math.floor(i / n), time / 1000, n);
        let v = Number.isFinite(raw) ? Math.min(1, Math.max(0, raw)) : 0;
        if (k < 1) v = (from[i] ?? 0) + (v - (from[i] ?? 0)) * mix;
        shown[i] = v;
        el.style.opacity = String(LIGHT.floor + (1 - LIGHT.floor) * v);
        el.style.transform = still ? "" : `scale(${1 - LIGHT.shrink * (1 - v)})`;
      }
    };

    const tick = (now: number) => {
      const delta = last ? Math.min(64, now - last) : 0;
      last = now;
      time += delta * settingsRef.current.speed * (reduce.matches ? REDUCED_SPEED : 1);
      paint();
      raf = requestAnimationFrame(tick);
    };

    const sync = () => {
      const run = onScreen && !document.hidden;
      if (run && !raf) raf = requestAnimationFrame(tick);
      if (!run && raf) {
        cancelAnimationFrame(raf);
        raf = 0;
        last = 0;
      }
    };

    const observer = new IntersectionObserver(([entry]) => {
      onScreen = entry?.isIntersecting ?? false;
      sync();
    });
    observer.observe(root);
    document.addEventListener("visibilitychange", sync);
    paint();

    return () => {
      cancelAnimationFrame(raf);
      observer.disconnect();
      document.removeEventListener("visibilitychange", sync);
    };
  }, [n]);

  return (
    <span
      ref={rootRef}
      role="status"
      data-slot="dot-matrix-loader"
      className={cn("inline-grid shrink-0 forced-color-adjust-none", gap, className)}
      style={{ gridTemplateColumns: `repeat(${n}, auto)`, color, ...style } as CSSProperties}
      {...props}
    >
      <span className="sr-only">{label}</span>
      {Array.from({ length: n * n }, (_, i) => (
        <span
          key={i}
          aria-hidden
          data-slot="dot-matrix-loader-dot"
          className={cn("rounded-full bg-current opacity-15 forced-colors:bg-[CanvasText]", dot)}
        />
      ))}
    </span>
  );
}
