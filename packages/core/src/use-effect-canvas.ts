"use client";

import { type RefObject, useEffect, useRef } from "react";

export interface EffectCanvasFrame {
  ctx: CanvasRenderingContext2D;
  /** Size in CSS pixels. The context is already scaled, so draw in CSS pixels. */
  width: number;
  height: number;
  /** ms since the loop first started, not counting paused time. */
  time: number;
  /** ms since the last frame (0 on the first frame and on still frames). */
  delta: number;
  /** True when this is the single still frame drawn for reduced motion. */
  still: boolean;
}

export interface UseEffectCanvasOptions {
  /** Draws one frame. Keep it free of React state: read props from refs. */
  draw: (frame: EffectCanvasFrame) => void;
  /** Stop the loop while true. A paused effect keeps its last frame. */
  paused?: boolean;
  /** Device pixel ratio cap. Lower it to trade sharpness for speed. Default 2. */
  maxDpr?: number;
  /** Time used for the reduced-motion still frame, in ms. Default 1200. */
  stillTime?: number;
}

/**
 * The shared loop for canvas effects. It keeps the canvas sharp and sized to its box, and
 * runs `draw` once per animation frame only while the canvas is on-screen, the tab is
 * visible, and the effect is not paused. With reduced motion it draws one still frame.
 *
 * Returns a ref for the `<canvas>`. The canvas should fill a positioned parent.
 */
export function useEffectCanvas({ draw, paused = false, maxDpr = 2, stillTime = 1200 }: UseEffectCanvasOptions) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const drawRef = useRef(draw);
  drawRef.current = draw;
  const pausedRef = useRef(paused);
  pausedRef.current = paused;
  const kickRef = useRef<() => void>(() => {});

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;

    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)");
    let width = 0;
    let height = 0;
    let dpr = 1;
    let raf = 0;
    let last = 0;
    let time = 0;
    let onScreen = false;

    const frame = (delta: number, still: boolean) => {
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      drawRef.current({ ctx, width, height, time: still ? stillTime : time, delta, still });
    };

    const shouldRun = () => onScreen && !document.hidden && !pausedRef.current && !reduce.matches;

    const tick = (now: number) => {
      const delta = last ? Math.min(64, now - last) : 0;
      last = now;
      time += delta;
      frame(delta, false);
      raf = shouldRun() ? requestAnimationFrame(tick) : 0;
      if (!raf) last = 0;
    };

    const kick = () => {
      if (reduce.matches) {
        cancelAnimationFrame(raf);
        raf = 0;
        if (width && height) frame(0, true);
        return;
      }
      if (shouldRun() && !raf) raf = requestAnimationFrame(tick);
    };
    kickRef.current = kick;

    const fit = () => {
      const rect = canvas.getBoundingClientRect();
      dpr = Math.min(maxDpr, Math.max(1, window.devicePixelRatio || 1));
      width = rect.width;
      height = rect.height;
      canvas.width = Math.max(1, Math.round(width * dpr));
      canvas.height = Math.max(1, Math.round(height * dpr));
      // Resizing clears the canvas: redraw at once so it never flashes empty.
      if (width && height) frame(0, reduce.matches);
      kick();
    };

    const ro = new ResizeObserver(fit);
    ro.observe(canvas);
    const io = new IntersectionObserver(([entry]) => {
      onScreen = entry?.isIntersecting ?? false;
      kick();
    });
    io.observe(canvas);
    document.addEventListener("visibilitychange", kick);
    reduce.addEventListener("change", kick);
    fit();

    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      io.disconnect();
      document.removeEventListener("visibilitychange", kick);
      reduce.removeEventListener("change", kick);
    };
  }, [maxDpr, stillTime]);

  // Resume when `paused` turns off.
  useEffect(() => {
    if (!paused) kickRef.current();
  }, [paused]);

  return canvasRef as RefObject<HTMLCanvasElement>;
}
