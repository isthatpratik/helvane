"use client";

import { cn, EASE_STANDARD } from "@helvane/core";
import { AnimatePresence, MotionConfig, motion } from "motion/react";
import { type ComponentProps, useMemo, useState } from "react";

/* ─────────────────────────────────────────────────────────────────────────
 * Types
 * ───────────────────────────────────────────────────────────────────────── */

export interface RollingCounterProps extends Omit<ComponentProps<"span">, "children" | "prefix"> {
  /** The number to show. Each digit rolls to its new value the shortest way round. */
  value: number;
  /** Options for `Intl.NumberFormat`, e.g. `{ style: "currency", currency: "USD" }` or `{ notation: "compact" }`. */
  format?: Intl.NumberFormatOptions;
  /** Locale for formatting. Defaults to "en-US", so the server and the browser agree. */
  locale?: string;
  /** Text before the number, e.g. "~". It is part of the accessible label. */
  prefix?: string;
  /** Text after the number, e.g. " req/s". It is part of the accessible label. */
  suffix?: string;
  /** How long one digit takes to roll, in ms. Default 500. */
  duration?: number;
  /**
   * How screen readers hear changes. `"off"` (default) keeps the label current but silent.
   * Use `"polite"` only for numbers people wait on, never for ones that tick every second.
   */
  "aria-live"?: "off" | "polite";
}

/* ─────────────────────────────────────────────────────────────────────────
 * Motion constants
 * ───────────────────────────────────────────────────────────────────────── */

/** Each column holds 0–9 three times, so a roll can wrap (9 → 0) without a jump. */
const STRIP = Array.from({ length: 30 }, (_, i) => i % 10);
/** The middle copy is home. After a roll ends, the column snaps back into it, invisibly. */
const HOME = 10;

/** Columns that appear or leave (99 → 100) fade; the others slide over to make room. */
const PRESENCE = {
  enter: { opacity: 1, y: "0%" },
  from: { opacity: 0, y: "-25%" },
  exit: { opacity: 0, y: "25%" },
} as const;

/* ─────────────────────────────────────────────────────────────────────────
 * RollingCounter
 * ───────────────────────────────────────────────────────────────────────── */

type Cell = { key: string; char: string; digit: number | null };

export function RollingCounter({
  value,
  format,
  locale = "en-US",
  prefix,
  suffix,
  duration = 500,
  "aria-live": live = "off",
  className,
  ...props
}: RollingCounterProps) {
  const formatter = useMemo(() => new Intl.NumberFormat(locale, format), [locale, JSON.stringify(format)]);
  const text = formatter.format(value);
  const cells = toCells(text);
  const seconds = duration / 1000;
  const move = { duration: seconds, ease: EASE_STANDARD };
  const leave = { duration: seconds * 0.6, ease: EASE_STANDARD };

  return (
    <MotionConfig reducedMotion="user">
      <span
        data-slot="rolling-counter"
        className={cn("inline-flex items-start whitespace-pre tabular-nums", className)}
        {...props}
      >
        <span data-slot="rolling-counter-label" aria-live={live} aria-atomic className="sr-only">
          {`${prefix ?? ""}${text}${suffix ?? ""}`}
        </span>

        <span aria-hidden className="relative inline-flex items-start">
          {prefix && (
            <motion.span layout="position" transition={move} data-slot="rolling-counter-prefix">
              {prefix}
            </motion.span>
          )}
          <AnimatePresence initial={false} mode="popLayout">
            {cells.map((cell) => (
              <motion.span
                key={cell.key}
                layout="position"
                initial={PRESENCE.from}
                animate={PRESENCE.enter}
                exit={{ ...PRESENCE.exit, transition: leave }}
                transition={move}
                data-slot={cell.digit === null ? "rolling-counter-symbol" : "rolling-counter-digit"}
                className="inline-block"
              >
                {cell.digit === null ? cell.char : <DigitColumn digit={cell.digit} duration={duration} />}
              </motion.span>
            ))}
          </AnimatePresence>
          {suffix && (
            <motion.span layout="position" transition={move} data-slot="rolling-counter-suffix">
              {suffix}
            </motion.span>
          )}
        </span>
      </span>
    </MotionConfig>
  );
}

/* ─────────────────────────────────────────────────────────────────────────
 * One digit column
 *
 * The column is as tall as one line (an invisible "0" sizes it) and clips a
 * strip of 30 digits. `position` is the strip index in view. A change moves
 * it at most 5 steps either way, which is the shortest roll. When the roll
 * ends, the strip snaps back to the middle copy of the same digit with no
 * transition, so the next roll always has room in both directions.
 * ───────────────────────────────────────────────────────────────────────── */

function DigitColumn({ digit, duration }: { digit: number; duration: number }) {
  const [state, setState] = useState({ digit, position: HOME + digit, snap: true });

  if (digit !== state.digit) {
    // Re-centre first if a fast run of changes left the strip near an edge.
    const from = state.position < 5 || state.position > 24 ? HOME + state.digit : state.position;
    const delta = ((((digit - state.digit) % 10) + 15) % 10) - 5;
    setState({ digit, position: from + delta, snap: false });
  }

  function onTransitionEnd() {
    const home = HOME + state.digit;
    // Always go back to rest, also when the roll ended on the middle copy: `snap` also ends the rolling state.
    if (state.position !== home || !state.snap) setState({ ...state, position: home, snap: true });
  }

  return (
    <span
      data-slot="rolling-counter-column"
      data-state={state.snap ? "idle" : "rolling"}
      // While a digit rolls, the top and bottom edges fade, so digits slide in and out and are not cut by a hard
      // line. At rest there is no mask: the digit is whole.
      className="relative inline-block overflow-clip data-[state=rolling]:[mask-image:linear-gradient(to_bottom,transparent,black_16%,black_84%,transparent)] motion-reduce:[mask-image:none]"
    >
      <span className="invisible">0</span>
      <span
        onTransitionEnd={onTransitionEnd}
        className={cn(
          "absolute inset-x-0 top-0 flex flex-col items-center",
          state.snap ? "transition-none" : "transition-transform ease-standard motion-reduce:transition-none",
        )}
        style={{
          transform: `translateY(${(-state.position * 100) / STRIP.length}%)`,
          transitionDuration: state.snap ? undefined : `${duration}ms`,
        }}
      >
        {STRIP.map((n, i) => (
          <span key={i}>{n}</span>
        ))}
      </span>
    </span>
  );
}

/* ─────────────────────────────────────────────────────────────────────────
 * Helpers
 * ───────────────────────────────────────────────────────────────────────── */

/**
 * Split formatted text into cells, keyed by their place counted from the right.
 * The ones digit is always the same column, so 99 → 100 rolls the ones and tens
 * and adds a hundreds column, rather than shuffling every column.
 */
function toCells(text: string): Cell[] {
  const chars = Array.from(text);
  return chars.map((char, i) => {
    const place = chars.length - 1 - i;
    const isDigit = char >= "0" && char <= "9";
    return isDigit
      ? { key: `d${place}`, char, digit: Number(char) }
      : { key: `s${place}${char}`, char, digit: null };
  });
}
