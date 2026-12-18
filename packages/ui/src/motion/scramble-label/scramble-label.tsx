"use client";

import { cn } from "@helvane/core";
import { type ComponentProps, type PointerEvent as ReactPointerEvent, useEffect, useLayoutEffect, useRef } from "react";

/* ─────────────────────────────────────────────────────────────────────────
 * Types
 * ───────────────────────────────────────────────────────────────────────── */

export type ScrambleTrigger = "change" | "mount" | "hover" | "inView";

export interface ScrambleLabelProps extends Omit<ComponentProps<"span">, "children"> {
  /** The text to show. Screen readers always get this text, never the glyphs. */
  value: string;
  /** Time from the start of the scramble until the last character settles, in ms. Default 700. */
  duration?: number;
  /** Characters to cycle through before each one settles. Keep them the same width as the text. */
  glyphs?: string;
  /**
   * What starts a scramble:
   * - `"change"` (default): every time `value` changes after the first render.
   * - `"mount"`: once, on first render, and on every change after.
   * - `"hover"`: each time a mouse enters the label, or the link or button it sits in. Changes to `value` swap at once.
   * - `"inView"`: once, the first time the label scrolls into view, and on every change after.
   */
  trigger?: ScrambleTrigger;
}

/* ─────────────────────────────────────────────────────────────────────────
 * Motion constants
 * ───────────────────────────────────────────────────────────────────────── */

/** Quiet ASCII marks: every mono font has them, at the same width as letters. */
const DEFAULT_GLYPHS = "-_:=+*/\\<>.";

const SCRAMBLE = {
  /** ms a glyph stays before it changes. Slower than a frame, so it flickers calmly. */
  cycle: 60,
  /** Share of `duration` before the first character settles. The rest settles left to right. */
  lead: 0.3,
} as const;

/* ─────────────────────────────────────────────────────────────────────────
 * ScrambleLabel
 *
 * React renders the real text into one text node. The animation writes that
 * node's `nodeValue` from a requestAnimationFrame loop, so no React state
 * changes per frame and React's own text update stays in sync.
 * ───────────────────────────────────────────────────────────────────────── */

export function ScrambleLabel({
  value,
  duration = 700,
  glyphs = DEFAULT_GLYPHS,
  trigger = "change",
  className,
  onPointerEnter,
  ...props
}: ScrambleLabelProps) {
  const rootRef = useRef<HTMLSpanElement>(null);
  const textRef = useRef<HTMLSpanElement>(null);
  const rafRef = useRef(0);
  const previousRef = useRef<string | null>(null);
  const armedRef = useRef(trigger !== "inView");
  const settingsRef = useRef({ duration, glyphs });
  settingsRef.current = { duration, glyphs };

  const stop = () => {
    cancelAnimationFrame(rafRef.current);
    rafRef.current = 0;
  };

  /** Scramble from `from` to `to`. Writes the first frame at once, so the new value never flashes. */
  const play = (from: string, to: string) => {
    const node = textRef.current?.firstChild;
    const root = rootRef.current;
    if (!node || !root) return;
    stop();
    // Nobody sees a scramble in a hidden tab: show the result.
    if (prefersReducedMotion() || document.hidden) {
      node.nodeValue = to;
      root.dataset.state = "idle";
      return;
    }

    const { duration: total, glyphs: set } = settingsRef.current;
    const length = Math.max(from.length, to.length);
    const settleStart = total * SCRAMBLE.lead;
    const step = length > 1 ? (total - settleStart) / (length - 1) : 0;
    let start = 0;
    let lastTick = -1;

    const frame = (now: number) => {
      if (!start) start = now;
      const elapsed = now - start;
      const tick = Math.floor(elapsed / SCRAMBLE.cycle);
      if (tick !== lastTick || elapsed >= total) {
        lastTick = tick;
        let text = "";
        for (let i = 0; i < length; i++) {
          const target = to[i] ?? "";
          if (elapsed >= settleStart + step * i) text += target;
          // Spaces stay spaces, so words keep their shape while they resolve.
          else if (target === " " || (target === "" && from[i] === " ")) text += " ";
          else text += set[Math.floor(Math.random() * set.length)] ?? target;
        }
        node.nodeValue = text;
      }
      if (elapsed < total) {
        rafRef.current = requestAnimationFrame(frame);
      } else {
        rafRef.current = 0;
        node.nodeValue = to;
        root.dataset.state = "idle";
      }
    };

    root.dataset.state = "scrambling";
    frame(performance.now());
  };

  // Value changes. Layout effect: the first scrambled frame replaces the new text before paint.
  useLayoutEffect(() => {
    const previous = previousRef.current;
    previousRef.current = value;
    const firstRender = previous === null;

    if (firstRender) {
      if (trigger === "mount") play(value, value);
      return;
    }
    if (previous === value) return;
    if (trigger === "hover" || !armedRef.current) {
      stop();
      const node = textRef.current?.firstChild;
      if (node) node.nodeValue = value;
      return;
    }
    play(previous, value);
    // play and stop only read refs.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [value]);

  // inView: scramble once, the first time the label is on screen.
  useEffect(() => {
    if (trigger !== "inView" || armedRef.current) return;
    const root = rootRef.current;
    if (!root) return;
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry?.isIntersecting) return;
      observer.disconnect();
      armedRef.current = true;
      const current = previousRef.current ?? "";
      play(current, current);
    });
    observer.observe(root);
    return () => observer.disconnect();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [trigger]);

  // hover: a label inside a link or a button plays when the mouse enters that control, not only the text.
  const valueRef = useRef(value);
  valueRef.current = value;
  useEffect(() => {
    if (trigger !== "hover") return;
    const host = rootRef.current?.parentElement?.closest<HTMLElement>("a, button, [role=button], summary");
    if (!host) return;
    const enter = (event: PointerEvent) => {
      if (event.pointerType !== "mouse" || rafRef.current) return;
      play(valueRef.current, valueRef.current);
    };
    host.addEventListener("pointerenter", enter);
    return () => host.removeEventListener("pointerenter", enter);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [trigger]);

  // Leave the real text in place if the component unmounts mid-scramble.
  useEffect(() => stop, []);

  function handlePointerEnter(event: ReactPointerEvent<HTMLSpanElement>) {
    onPointerEnter?.(event);
    // Touch has no hover: a tap would fire this, so only a mouse plays it.
    if (trigger !== "hover" || event.pointerType !== "mouse" || rafRef.current) return;
    play(value, value);
  }

  return (
    <span
      ref={rootRef}
      data-slot="scramble-label"
      data-state="idle"
      onPointerEnter={handlePointerEnter}
      className={cn("inline-block font-mono whitespace-pre tabular-nums", className)}
      {...props}
    >
      <span className="sr-only">{value}</span>
      <span ref={textRef} aria-hidden data-slot="scramble-label-text">
        {value}
      </span>
    </span>
  );
}

/* ─────────────────────────────────────────────────────────────────────────
 * Helpers
 * ───────────────────────────────────────────────────────────────────────── */

function prefersReducedMotion() {
  return typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}
