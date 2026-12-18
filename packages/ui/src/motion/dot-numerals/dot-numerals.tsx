"use client";

import { cn } from "@helvane/core";
import { type ComponentProps, type CSSProperties, memo, useMemo } from "react";

/* ─────────────────────────────────────────────────────────────────────────
 * Dot Numerals
 * A number drawn as a dot matrix, like a departure board. Each character is
 * a 5 × 7 grid of dots. When the value changes, only the dots that differ
 * flip, one after another along the diagonal.
 *
 * The dots are plain DOM nodes with a CSS transition on `opacity` and
 * `scale`. No frame loop, no state per dot: a new value mid-flip retargets
 * each dot from where it is. Every digit cell has the same width, so the
 * number never shifts sideways while it changes.
 * ───────────────────────────────────────────────────────────────────────── */

const ROWS = 7;

/** 5 × 7 digits and the marks numbers need. `#` is a lit dot. Punctuation is narrower than a digit. */
const GLYPHS: Record<string, readonly string[]> = {
  "0": [".###.", "#...#", "#...#", "#...#", "#...#", "#...#", ".###."],
  "1": ["..#..", ".##..", "..#..", "..#..", "..#..", "..#..", ".###."],
  "2": [".###.", "#...#", "....#", "...#.", "..#..", ".#...", "#####"],
  "3": [".###.", "#...#", "....#", "..##.", "....#", "#...#", ".###."],
  "4": ["...#.", "..##.", ".#.#.", "#..#.", "#####", "...#.", "...#."],
  "5": ["#####", "#....", "####.", "....#", "....#", "#...#", ".###."],
  "6": [".###.", "#....", "#....", "####.", "#...#", "#...#", ".###."],
  "7": ["#####", "....#", "...#.", "..#..", "..#..", "..#..", "..#.."],
  "8": [".###.", "#...#", "#...#", ".###.", "#...#", "#...#", ".###."],
  "9": [".###.", "#...#", "#...#", ".####", "....#", "....#", ".###."],
  ".": [".", ".", ".", ".", ".", ".", "#"],
  ",": ["..", "..", "..", "..", ".#", ".#", "#."],
  ":": [".", ".", "#", ".", "#", ".", "."],
  "-": ["...", "...", "...", "###", "...", "...", "..."],
  "\u2212": ["...", "...", "...", "###", "...", "...", "..."],
  "+": ["...", "...", ".#.", "###", ".#.", "...", "..."],
  "/": ["..#", "..#", ".#.", ".#.", ".#.", "#..", "#.."],
  "%": ["##..#", "##.#.", "...#.", "..#..", ".#...", ".#.##", "#..##"],
  $: ["..#..", ".####", "#.#..", ".###.", "..#.#", "####.", "..#.."],
  " ": ["..", "..", "..", "..", "..", "..", ".."],
};

/** A blank digit cell: pads short values so the width holds. */
const BLANK = Array.from({ length: ROWS }, () => ".....");
/** Characters with no glyph show as a blank, three dots wide. */
const UNKNOWN = Array.from({ length: ROWS }, () => "...");

const SIZE = {
  sm: { dot: "size-0.75", gap: "gap-px", between: "gap-1" },
  md: { dot: "size-1", gap: "gap-0.5", between: "gap-1.5" },
  lg: { dot: "size-1.5", gap: "gap-0.75", between: "gap-2.25" },
} as const;

export interface DotNumeralsProps extends Omit<ComponentProps<"span">, "children"> {
  /** The value to show. A number is formatted with `format`; a string is shown as it is (for example "12:45"). */
  value: number | string;
  /** Options for `Intl.NumberFormat` when `value` is a number. */
  format?: Intl.NumberFormatOptions;
  /** Locale for formatting. Defaults to "en-US", so the server and the browser agree. */
  locale?: string;
  /**
   * Smallest number of character cells. Shorter values are padded on the left with blank digit cells, so the
   * component keeps one width while the value grows. Set it to the longest value you expect.
   */
  minChars?: number;
  /** Dot size: sm 3px, md 4px, lg 6px, with gaps to match. Default "md". */
  size?: "sm" | "md" | "lg";
  /** Show unlit dots faintly, so each cell reads as a matrix. Default true. */
  ghost?: boolean;
  /** Delay between one diagonal of dots and the next, in ms. 0 flips all dots together. Default 14. */
  stagger?: number;
  /**
   * How screen readers hear changes. `"off"` (default) keeps the text current but silent.
   * Use `"polite"` only for numbers people wait on.
   */
  "aria-live"?: "off" | "polite";
}

export function DotNumerals({
  value,
  format,
  locale = "en-US",
  minChars = 0,
  size = "md",
  ghost = true,
  stagger = 14,
  "aria-live": live = "off",
  className,
  ...props
}: DotNumeralsProps) {
  const formatKey = JSON.stringify(format);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  const formatter = useMemo(() => new Intl.NumberFormat(locale, format), [locale, formatKey]);
  const text = typeof value === "number" ? formatter.format(value) : value;
  const chars = Array.from(text);
  const pad = Math.max(0, Math.round(minChars) - chars.length);
  const s = SIZE[size];

  return (
    <span
      data-slot="dot-numerals"
      data-size={size}
      className={cn("relative inline-flex max-w-full shrink-0 items-start forced-color-adjust-none", s.between, className)}
      {...props}
    >
      <span data-slot="dot-numerals-label" aria-live={live} aria-atomic className="sr-only">
        {text}
      </span>
      {Array.from({ length: pad }, (_, i) => (
        // Keyed by place from the right, the same as real characters, so a blank that becomes a digit keeps its dots.
        <Glyph key={`c${chars.length + pad - 1 - i}`} rows={BLANK} size={size} ghost={ghost} stagger={stagger} />
      ))}
      {chars.map((char, i) => (
        <Glyph
          key={`c${chars.length - 1 - i}`}
          rows={GLYPHS[char] ?? UNKNOWN}
          size={size}
          ghost={ghost}
          stagger={stagger}
        />
      ))}
    </span>
  );
}

/* ─────────────────────────────────────────────────────────────────────────
 * One character
 *
 * The dots stay mounted while the character changes; only `data-state`
 * flips. The transition delay grows along the diagonal, so the change runs
 * across the glyph from the top left.
 * ───────────────────────────────────────────────────────────────────────── */

const Glyph = memo(function Glyph({
  rows,
  size,
  ghost,
  stagger,
}: {
  rows: readonly string[];
  size: "sm" | "md" | "lg";
  ghost: boolean;
  stagger: number;
}) {
  const s = SIZE[size];
  const cols = rows[0]?.length ?? 0;
  return (
    <span
      aria-hidden
      data-slot="dot-numerals-char"
      className={cn("inline-grid shrink-0", s.gap)}
      style={{ gridTemplateColumns: `repeat(${cols}, auto)` }}
    >
      {rows.map((row, y) =>
        Array.from(row, (cell, x) => (
          <span
            key={`${x}-${y}`}
            data-slot="dot-numerals-dot"
            data-state={cell === "#" ? "on" : "off"}
            className={cn(
              "rounded-full bg-current transition-[opacity,scale] duration-200 ease-standard motion-reduce:transition-none",
              "data-[state=off]:scale-[0.6] forced-colors:bg-[CanvasText]",
              ghost ? "data-[state=off]:opacity-15" : "data-[state=off]:opacity-0",
              s.dot,
            )}
            style={stagger > 0 ? ({ transitionDelay: `${(x + y) * stagger}ms` } as CSSProperties) : undefined}
          />
        )),
      )}
    </span>
  );
});
