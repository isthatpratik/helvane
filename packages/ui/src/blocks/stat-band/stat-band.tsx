"use client";

import { cn } from "@helvane/core";
import { type ComponentProps, type ReactNode, useEffect, useId, useMemo, useRef } from "react";

/* ─────────────────────────────────────────────────────────────────────────
 * Stat Band
 * A row of three or four large figures with a label and a short note,
 * divided by hairlines. Each figure can count up once when the band scrolls
 * into view.
 *
 * The final value is in the markup, so the server and the browser render
 * the same text, the band works without JavaScript, and a screen reader
 * always reads the real number.
 * ───────────────────────────────────────────────────────────────────────── */

export interface Stat {
  /** Stable key. */
  id: string;
  /** The figure. */
  value: number;
  /** Text before the figure, e.g. "$" or "<". */
  prefix?: string;
  /** Text after the figure, e.g. "%", "s" or "×". */
  suffix?: string;
  /** Digits after the decimal point. Default 0. */
  decimals?: number;
  /** What the figure measures, e.g. "Median build time". */
  label: string;
  /** A short line of context or the source, e.g. "Across all workspaces, last 30 days". */
  note?: ReactNode;
}

export interface StatBandProps extends Omit<ComponentProps<"section">, "children"> {
  /** Three or four stats work best. */
  stats: Stat[];
  /** Short mono label above the band. Also the section's accessible name. */
  label?: ReactNode;
  /**
   * When the figures count up from zero.
   * "enter" (default): once, when the band scrolls into view. A band that is already in view when the page loads stays still.
   * "always": also when it is in view on mount. Use it only for bands you mount on the client.
   * `false`: never.
   */
  countUp?: "enter" | "always" | false;
  /** Length of the count in ms. Default 1200. */
  duration?: number;
  /** BCP 47 locale for number formatting. Default "en-US", fixed so the server and the browser render the same text. */
  locale?: string;
}

/* ─────────────────────────────────────────────────────────────────────────
 * Constants
 * ───────────────────────────────────────────────────────────────────────── */

/** Column count on wide screens. Literal class names, so Tailwind can see them. */
const COLUMNS: Record<number, string> = {
  1: "@4xl:grid-cols-1",
  2: "@4xl:grid-cols-2",
  3: "@4xl:grid-cols-3",
  4: "@4xl:grid-cols-4",
};

/** Share of the band that has to be visible before the count starts. */
const VISIBLE_SHARE = 0.4;

/** Decelerates into the final value, like `ease-standard`. */
const easeOut = (t: number) => 1 - (1 - t) ** 4;

/* ─────────────────────────────────────────────────────────────────────────
 * StatBand
 * ───────────────────────────────────────────────────────────────────────── */

export function StatBand({
  stats,
  label,
  countUp = "enter",
  duration = 1200,
  locale = "en-US",
  className,
  ...props
}: StatBandProps) {
  const id = useId();
  const rootRef = useRef<HTMLElement>(null);

  const formatters = useMemo(
    () =>
      stats.map((s) => new Intl.NumberFormat(locale, { minimumFractionDigits: s.decimals ?? 0, maximumFractionDigits: s.decimals ?? 0 })),
    [stats, locale],
  );

  // The count reads the latest values from a ref, so a new `stats` array does not restart it.
  const latest = useRef({ stats, formatters });
  latest.current = { stats, formatters };

  useEffect(() => {
    const root = rootRef.current;
    if (!root || countUp === false) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    // Write to the text nodes React made. No React state changes in the frame loop.
    const write = (progress: number) => {
      const { stats: list, formatters: fmt } = latest.current;
      root.querySelectorAll<HTMLElement>("[data-slot='stat-band-number']").forEach((el, i) => {
        const text = el.firstChild;
        const stat = list[i];
        const f = fmt[i];
        if (text && stat && f) text.nodeValue = f.format(stat.value * progress);
      });
    };

    let frame = 0;
    let touched = false;
    let first = true;

    const run = () => {
      const start = performance.now();
      const tick = (now: number) => {
        const t = Math.min(1, (now - start) / duration);
        write(easeOut(t));
        if (t < 1) frame = requestAnimationFrame(tick);
      };
      frame = requestAnimationFrame(tick);
    };

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry) return;
        if (first) {
          first = false;
          if (entry.isIntersecting && countUp !== "always") {
            // Already on screen at page load: the reader has seen the final value, so leave it.
            observer.disconnect();
            return;
          }
          // Off-screen: set the start value now, where nobody sees the change.
          touched = true;
          write(0);
        }
        if (entry.isIntersecting) {
          observer.disconnect();
          run();
        }
      },
      { threshold: VISIBLE_SHARE },
    );
    observer.observe(root);

    return () => {
      observer.disconnect();
      cancelAnimationFrame(frame);
      if (touched) write(1);
    };
  }, [countUp, duration]);

  return (
    <section
      data-slot="stat-band"
      ref={rootRef}
      aria-labelledby={label ? `${id}-label` : undefined}
      className={cn("@container text-fg", className)}
      {...props}
    >
      {label && (
        <p id={`${id}-label`} data-slot="stat-band-label" className="label-mono pb-4 text-fg-subtle">
          {label}
        </p>
      )}
      {/* Cells draw their right and bottom edge. The grid hangs 1px out of the frame, so the last column and row lose theirs. */}
      <div data-slot="stat-band-frame" className="overflow-hidden border-border border-y">
        <dl data-slot="stat-band-grid" className={cn("-mr-px -mb-px grid grid-cols-1 @md:grid-cols-2", COLUMNS[Math.min(4, stats.length)])}>
          {stats.map((stat, i) => (
            <div
              key={stat.id}
              data-slot="stat-band-stat"
              className="relative flex min-w-0 flex-col gap-1 border-border border-r border-b px-6 py-8 @3xl:px-8 @3xl:py-10"
            >
              <dt data-slot="stat-band-stat-label" className="title-4 order-2 pt-3">
                {stat.label}
              </dt>
              <dd data-slot="stat-band-figure" className="display-2 @6xl:display-1 order-1 whitespace-nowrap tabular-nums">
                {/* The animated text is hidden from assistive tech. The sr-only copy always holds the final value. */}
                <span aria-hidden>
                  {stat.prefix && <span className="text-fg-muted">{stat.prefix}</span>}
                  <span data-slot="stat-band-number">{formatters[i]?.format(stat.value)}</span>
                  {stat.suffix && <span className="text-fg-muted">{stat.suffix}</span>}
                </span>
                <span className="sr-only">
                  {stat.prefix}
                  {formatters[i]?.format(stat.value)}
                  {stat.suffix}
                </span>
              </dd>
              {stat.note && (
                <dd data-slot="stat-band-note" className="caption-5 order-3 max-w-xs text-pretty text-fg-subtle">
                  {stat.note}
                </dd>
              )}
            </div>
          ))}
        </dl>
      </div>
    </section>
  );
}
