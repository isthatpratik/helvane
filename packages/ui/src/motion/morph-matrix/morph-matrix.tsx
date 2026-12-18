"use client";

import { cn } from "@helvane/core";
import { type ComponentProps, type CSSProperties, useMemo } from "react";

/* ─────────────────────────────────────────────────────────────────────────
 * Morph Matrix
 * A small dot grid that holds one shape at a time (a bar, a pill, a circle,
 * a tall panel) and morphs to the next when `shape` changes. Use it for a
 * status or loading moment where the shape stands for a phase.
 *
 * The grid never changes size: every dot is always mounted, and a shape only
 * decides which dots are lit. Each dot has a CSS transition on `opacity` and
 * `scale`, delayed by its distance from the centre, so a morph spreads
 * outward. A new shape mid-morph retargets every dot from where it is.
 * No frame loop and nothing to pause.
 * ───────────────────────────────────────────────────────────────────────── */

export type MorphShapeName = "bar" | "pill" | "circle" | "panel";

/** A custom shape: a rounded rectangle centred in the grid. All values are a share of the grid side, 0 to 1. */
export interface MorphShape {
  /** Width, as a share of the grid width. */
  width: number;
  /** Height, as a share of the grid height. */
  height: number;
  /** Corner radius, as a share of the shorter side of the shape: 0 is square, 0.5 is fully round. */
  radius: number;
}

export const MORPH_SHAPES: Record<MorphShapeName, MorphShape> = {
  /** A thin line: idle, queued. */
  bar: { width: 1, height: 0.2, radius: 0.15 },
  /** A capsule: working. */
  pill: { width: 0.78, height: 0.4, radius: 0.5 },
  /** A full disc: busy, thinking. */
  circle: { width: 1, height: 1, radius: 0.5 },
  /** A tall card: result, document. */
  panel: { width: 0.6, height: 1, radius: 0.18 },
};

const SCALE = {
  sm: { dot: "size-0.5", gap: "gap-0.5" },
  md: { dot: "size-0.75", gap: "gap-0.75" },
  lg: { dot: "size-1", gap: "gap-1" },
} as const;

/** Same cell, same number, every time, on the server and in the browser. */
function hash(x: number, y: number, seed: number) {
  let h = (x * 374761393 + y * 668265263 + seed * 2147483647) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

export interface MorphMatrixProps extends Omit<ComponentProps<"span">, "children"> {
  /** The shape to show: a built-in name or your own rounded rectangle. Default "circle". */
  shape?: MorphShapeName | MorphShape;
  /** Dots per side, from 7 to 25. Odd numbers centre best. Default 15. */
  size?: number;
  /** Dot size: sm 2px, md 3px, lg 4px, with gaps to match. Default "md". */
  scale?: "sm" | "md" | "lg";
  /**
   * Share of columns that carry the accent colour, 0 to 1. The rest use the text colour at two strengths.
   * Default 0.25.
   */
  accent?: number;
  /** Changes which dots are bright, dim or accent. The same seed always gives the same texture. Default 1. */
  seed?: number;
  /** How long the morph takes to spread from the centre to the corners, in ms. Default 220. */
  spread?: number;
  /** What the shape stands for, for screen readers, for example "Building". Without it the matrix is decorative. */
  label?: string;
}

export function MorphMatrix({
  shape = "circle",
  size = 15,
  scale = "md",
  accent = 0.25,
  seed = 1,
  spread = 220,
  label,
  className,
  style,
  ...props
}: MorphMatrixProps) {
  const n = Math.round(Math.min(25, Math.max(7, size)));
  const s = SCALE[scale];
  const shapeName = typeof shape === "string" ? shape : "custom";
  const def = typeof shape === "string" ? (MORPH_SHAPES[shape] ?? MORPH_SHAPES.circle) : shape;
  const { width, height, radius } = def;

  /** Per-dot values that never change with the shape: texture level and delay. */
  const cells = useMemo(() => {
    const c = (n - 1) / 2;
    const far = Math.hypot(c, c) || 1;
    return Array.from({ length: n * n }, (_, i) => {
      const x = i % n;
      const y = Math.floor(i / n);
      const roll = hash(x, y, seed);
      // Whole columns take the accent, so the texture reads as vertical bands, not confetti.
      const accentColumn = hash(x, 0, seed + 7) < accent;
      return {
        tone: accentColumn ? (roll < 0.72 ? "accent" : "soft") : roll < 0.6 ? "strong" : "soft",
        delay: Math.round((Math.hypot(x - c, y - c) / far) * spread),
      };
    });
  }, [n, seed, accent, spread]);

  /** Which dots the shape lights. Dot centres are tested against a rounded rectangle. */
  const lit = useMemo(() => {
    const half = n / 2;
    const hw = Math.max(0.5, (Math.min(1, Math.max(0, width)) * n) / 2);
    const hh = Math.max(0.5, (Math.min(1, Math.max(0, height)) * n) / 2);
    const r = Math.min(0.5, Math.max(0, radius)) * 2 * Math.min(hw, hh);
    return Array.from({ length: n * n }, (_, i) => {
      const px = Math.abs((i % n) + 0.5 - half);
      const py = Math.abs(Math.floor(i / n) + 0.5 - half);
      // Signed distance to a rounded rectangle.
      const qx = px - (hw - r);
      const qy = py - (hh - r);
      const d = Math.hypot(Math.max(qx, 0), Math.max(qy, 0)) + Math.min(Math.max(qx, qy), 0) - r;
      return d <= 0.05;
    });
  }, [n, width, height, radius]);

  return (
    <span
      role={label ? "img" : undefined}
      aria-label={label}
      aria-hidden={label ? undefined : true}
      data-slot="morph-matrix"
      data-shape={shapeName}
      className={cn("inline-grid shrink-0 text-fg forced-color-adjust-none", s.gap, className)}
      style={{ gridTemplateColumns: `repeat(${n}, auto)`, ...style } as CSSProperties}
      {...props}
    >
      {cells.map((cell, i) => (
        <span
          key={i}
          aria-hidden
          data-slot="morph-matrix-dot"
          data-state={lit[i] ? "on" : "off"}
          data-tone={cell.tone}
          className={cn(
            "rounded-full transition-[opacity,scale] duration-300 ease-standard motion-reduce:transition-none",
            // Leaving is shorter than arriving.
            "data-[state=off]:scale-[0.4] data-[state=off]:opacity-0 data-[state=off]:duration-200",
            "data-[tone=accent]:bg-accent data-[tone=soft]:bg-current data-[tone=strong]:bg-current",
            "data-[state=on]:data-[tone=soft]:opacity-35",
            "forced-colors:bg-[CanvasText]",
            s.dot,
          )}
          style={{ transitionDelay: `${cell.delay}ms` }}
        />
      ))}
    </span>
  );
}
