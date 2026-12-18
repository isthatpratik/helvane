"use client";

import { cn } from "@helvane/core";
import { ArrowDownRight, ArrowUpRight, CircleAlert, Minus } from "runeicons-react";
import { type ComponentProps, type KeyboardEvent, type PointerEvent, useEffect, useId, useLayoutEffect, useMemo, useRef, useState } from "react";

/* ─────────────────────────────────────────────────────────────────────────
 * Types
 * ───────────────────────────────────────────────────────────────────────── */

export type MetricState = "ready" | "loading" | "empty" | "error";

export interface MetricDeltaProps extends Omit<ComponentProps<"div">, "children"> {
  /** What the number is, in sentence case, e.g. "Successful deploys". */
  label: string;
  /** The current value. `null` shows the empty state. */
  value: number | null;
  /** `Intl.NumberFormat` options for the value, e.g. `{ style: "currency", currency: "USD" }`. */
  format?: Intl.NumberFormatOptions;
  /** BCP 47 locale for number formatting. Default "en-US", fixed so the server and the browser render the same text. */
  locale?: string;
  /** The same metric in the comparison period. The change is worked out from it. */
  previous?: number | null;
  /** The change as a fraction (0.124 = +12.4%). Overrides `previous`. */
  change?: number;
  /** Names the comparison period, e.g. "vs last week". */
  comparisonLabel?: string;
  /** Which direction is good news. Sets the tone of the change. Default "up". */
  goodDirection?: "up" | "down";
  /** Uncertainty as a fraction, shown as "± 1.2%". Or any range text, e.g. "4.1K to 4.6K". */
  range?: number | string;
  /** Values for the current period, oldest first. Draws the sparkline. */
  series?: number[];
  /** Values for the comparison period, oldest first. Drawn as a faint line on the same scale. */
  comparisonSeries?: number[];
  /** A label per point in `series`, e.g. dates. Shown when you hover the sparkline. */
  seriesLabels?: string[];
  /** Loading, empty or error state. Default "ready" (or "empty" when `value` is null). */
  state?: MetricState;
  /** Text for the empty state. */
  emptyMessage?: string;
  /** Text for the error state. Say what failed. */
  errorMessage?: string;
  /** Shows a "Try again" button in the error state. */
  onRetry?: () => void;
}

/* ─────────────────────────────────────────────────────────────────────────
 * Constants
 * ───────────────────────────────────────────────────────────────────────── */

const SPARK = {
  /** viewBox size. The SVG stretches to the tile width; strokes keep their width. */
  width: 200,
  height: 48,
  /** Vertical breathing room so the line never touches the edges. */
  pad: 4,
} as const;

/** A change smaller than this (0.05%) counts as flat. */
const FLAT = 0.0005;

const TONE = {
  good: "bg-tone-success-fill text-tone-success-fg",
  bad: "bg-tone-danger-fill text-tone-danger-fg",
  flat: "bg-tone-neutral-fill text-tone-neutral-fg",
} as const;

/* ─────────────────────────────────────────────────────────────────────────
 * MetricDelta
 * ───────────────────────────────────────────────────────────────────────── */

export function MetricDelta({
  label,
  value,
  format,
  locale = "en-US",
  previous,
  change: changeProp,
  comparisonLabel = "vs previous period",
  goodDirection = "up",
  range,
  series,
  comparisonSeries,
  seriesLabels,
  state: stateProp,
  emptyMessage = "No data for this period yet.",
  errorMessage = "This metric did not load.",
  onRetry,
  className,
  ...props
}: MetricDeltaProps) {
  const id = useId();
  const state: MetricState = stateProp ?? (value === null ? "empty" : "ready");

  const fmt = useMemo(() => new Intl.NumberFormat(locale, format), [locale, format]);
  const pct = useMemo(
    () => new Intl.NumberFormat(locale, { style: "percent", maximumFractionDigits: 1, signDisplay: "exceptZero" }),
    [locale],
  );
  const pctPlain = useMemo(() => new Intl.NumberFormat(locale, { style: "percent", maximumFractionDigits: 1 }), [locale]);

  const change =
    changeProp ?? (value !== null && previous != null && previous !== 0 ? (value - previous) / Math.abs(previous) : undefined);
  const direction = change === undefined || Math.abs(change) < FLAT ? "flat" : change > 0 ? "up" : "down";
  const tone = direction === "flat" ? "flat" : direction === goodDirection ? "good" : "bad";
  const Arrow = direction === "up" ? ArrowUpRight : direction === "down" ? ArrowDownRight : Minus;
  const rangeText = typeof range === "number" ? `± ${pctPlain.format(range)}` : range;

  return (
    <div
      data-slot="metric-delta"
      data-state={state}
      role="group"
      aria-labelledby={`${id}-label`}
      aria-busy={state === "loading" || undefined}
      className={cn("relative flex min-w-0 flex-col gap-3 rounded-card border border-border bg-surface p-5", className)}
      {...props}
    >
      <p id={`${id}-label`} data-slot="metric-delta-label" className="caption-4 text-fg-muted">
        {label}
      </p>

      {state === "loading" && <Skeleton sparkline={value === null || Boolean(series && series.length > 1)} />}

      {state === "empty" && (
        <div data-slot="metric-delta-empty" className="flex min-h-24 flex-col justify-end gap-1">
          <p className="display-3 text-fg-subtle" aria-hidden>
            –
          </p>
          <p className="caption-5 text-fg-muted">{emptyMessage}</p>
        </div>
      )}

      {state === "error" && (
        <div data-slot="metric-delta-error" role="alert" className="flex min-h-24 flex-col justify-end gap-2">
          <p className="caption-4 flex items-center gap-1.5 text-tone-danger-fg">
            <span aria-hidden className="inline-flex shrink-0">
              <CircleAlert size={14} />
            </span>
            {errorMessage}
          </p>
          {onRetry && (
            <button
              type="button"
              onClick={onRetry}
              className="caption-4 relative h-7 self-start rounded-control after:absolute after:inset-x-0 after:-inset-y-1.5 border border-border-strong px-2.5 text-fg outline-none transition-[background-color,scale] duration-200 ease-standard hover:bg-tone-neutral-fill focus-visible:ring-2 focus-visible:ring-ring active:scale-[0.96] pointer-coarse:h-11 pointer-coarse:px-3.5 motion-reduce:transition-none"
            >
              Try again
            </button>
          )}
        </div>
      )}

      {state === "ready" && value !== null && (
        <>
          <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
            <p data-slot="metric-delta-value" className="display-3 text-fg tabular-nums">
              <TweenedNumber value={value} format={fmt} duration={500} />
            </p>
            {rangeText && (
              <p data-slot="metric-delta-range" className="caption-5 font-mono text-fg-subtle tabular-nums">
                <span className="sr-only">Range </span>
                {rangeText}
              </p>
            )}
          </div>

          {change !== undefined && (
            <p data-slot="metric-delta-change" data-direction={direction} className="caption-5 flex flex-wrap items-center gap-2 text-fg-muted">
              <span className={cn("caption-4 inline-flex items-center gap-1 rounded-inner px-1.5 py-0.5 tabular-nums", TONE[tone])}>
                <span aria-hidden className="inline-flex shrink-0">
                  <Arrow size={12} />
                </span>
                <span className="sr-only">{direction === "flat" ? "No change" : direction === "up" ? "Up" : "Down"} </span>
                {direction === "flat" ? pctPlain.format(0) : pct.format(change)}
              </span>
              {comparisonLabel}
            </p>
          )}

          {series && series.length > 1 && (
            <Sparkline series={series} comparison={comparisonSeries} labels={seriesLabels} format={fmt} label={label} />
          )}
        </>
      )}
    </div>
  );
}

/* ─────────────────────────────────────────────────────────────────────────
 * Parts
 * ───────────────────────────────────────────────────────────────────────── */

/** Each row has the height of the part it stands in for, so nothing moves when the data arrives. */
function Skeleton({ sparkline }: { sparkline: boolean }) {
  return (
    <div data-slot="metric-delta-skeleton" className="flex flex-col gap-3 motion-safe:animate-pulse">
      <span aria-hidden className="display-3 flex h-[1.2em] items-center">
        <span className="h-6 w-32 rounded-inner bg-fg-faint" />
      </span>
      <span aria-hidden className="flex h-5 items-center">
        <span className="h-3 w-40 rounded-inner bg-fg-faint" />
      </span>
      {sparkline && <span aria-hidden className="h-17 w-full rounded-control bg-tone-neutral-fill" />}
      <span className="sr-only">Loading</span>
    </div>
  );
}

/** Close to `ease-standard`: fast start, long settle. */
const easeOut = (t: number) => 1 - (1 - t) ** 4;
const useIsoLayoutEffect = typeof window === "undefined" ? useEffect : useLayoutEffect;

/**
 * A number that rolls to its new value. It writes to the text node directly (no React state per frame),
 * starts from the value on screen so changes can interrupt each other, and cuts to the end under reduced motion.
 */
function TweenedNumber({ value, format, duration }: { value: number; format: Intl.NumberFormat; duration: number }) {
  const ref = useRef<HTMLSpanElement>(null);
  const shown = useRef(value);

  useIsoLayoutEffect(() => {
    const node = ref.current?.firstChild;
    if (!node) return;
    const from = shown.current;
    if (from === value || window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      shown.current = value;
      node.nodeValue = format.format(value);
      return;
    }
    // Keep whole numbers whole while the number rolls.
    const whole = Number.isInteger(from) && Number.isInteger(value);
    const start = performance.now();
    let frame = 0;
    node.nodeValue = format.format(from);
    const tick = (now: number) => {
      const t = Math.min(1, (now - start) / duration);
      const v = from + (value - from) * easeOut(t);
      shown.current = t === 1 ? value : whole ? Math.round(v) : v;
      node.nodeValue = format.format(shown.current);
      if (t < 1) frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [value, format, duration]);

  return <span ref={ref}>{format.format(value)}</span>;
}


function Sparkline({
  series,
  comparison,
  labels,
  format,
  label,
}: {
  series: number[];
  comparison?: number[];
  labels?: string[];
  format: Intl.NumberFormat;
  label: string;
}) {
  const [hover, setHover] = useState<number | null>(null);

  // One shared scale for both lines, so the faint line is a fair comparison.
  const all = comparison ? series.concat(comparison) : series;
  const min = Math.min(...all);
  const max = Math.max(...all);
  const span = max - min || 1;
  const steps = Math.max(series.length, comparison?.length ?? 0) - 1;

  const x = (i: number) => (i / steps) * SPARK.width;
  const y = (v: number) => SPARK.pad + (1 - (v - min) / span) * (SPARK.height - SPARK.pad * 2);
  const path = (data: number[]) => data.map((v, i) => `${i ? "L" : "M"}${x(i).toFixed(2)} ${y(v).toFixed(2)}`).join("");

  const last = series.length - 1;
  const active = hover ?? last;
  const activeValue = series[active] ?? 0;

  function onMove(e: PointerEvent<HTMLDivElement>) {
    const box = e.currentTarget.getBoundingClientRect();
    const i = Math.round(((e.clientX - box.left) / box.width) * steps);
    setHover(Math.min(last, Math.max(0, i)));
  }

  // Arrow keys step through the points, so the readout is not pointer-only.
  function onKey(e: KeyboardEvent<HTMLDivElement>) {
    const at = hover ?? last;
    const map: Record<string, number> = { ArrowLeft: at - 1, ArrowDown: at - 1, ArrowRight: at + 1, ArrowUp: at + 1, Home: 0, End: last };
    const next = map[e.key];
    if (next === undefined) return;
    e.preventDefault();
    setHover(Math.min(last, Math.max(0, next)));
  }

  const summary = `${label} trend: from ${format.format(series[0] ?? 0)} to ${format.format(series[last] ?? 0)} over ${series.length} points${
    comparison ? ", with the comparison period as a faint line" : ""
  }.`;

  return (
    <div data-slot="metric-delta-sparkline" className="flex flex-col gap-1">
      <p className="sr-only">{summary}</p>
      {/* A slider: the pointer or the arrow keys pick a point. `touch-pan-y` keeps page scroll working on phones. */}
      <div
        role="slider"
        tabIndex={0}
        aria-label={`${label}: point in the trend`}
        aria-valuemin={0}
        aria-valuemax={last}
        aria-valuenow={active}
        aria-valuetext={`${labels?.[active] ?? `Point ${active + 1}`}: ${format.format(activeValue)}`}
        className="relative h-12 touch-pan-y rounded-inner outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-4 focus-visible:ring-offset-surface"
        onPointerMove={onMove}
        onPointerLeave={() => setHover(null)}
        onKeyDown={onKey}
        onBlur={() => setHover(null)}
      >
        <svg
          aria-hidden
          viewBox={`0 0 ${SPARK.width} ${SPARK.height}`}
          preserveAspectRatio="none"
          className="absolute inset-0 size-full overflow-visible"
        >
          {comparison && comparison.length > 1 && (
            <path
              data-slot="metric-delta-comparison"
              d={path(comparison)}
              fill="none"
              stroke="var(--hv-color-border-strong)"
              strokeWidth={1.5}
              strokeDasharray="3 3"
              strokeLinecap="round"
              vectorEffect="non-scaling-stroke"
            />
          )}
          <path
            data-slot="metric-delta-line"
            d={path(series)}
            fill="none"
            stroke="var(--hv-color-fg)"
            strokeWidth={1.5}
            strokeLinejoin="round"
            strokeLinecap="round"
            vectorEffect="non-scaling-stroke"
          />
        </svg>
        {/* The crosshair stays mounted and fades, so it never pops. It follows the pointer with no delay. */}
        <span
          aria-hidden
          data-slot="metric-delta-crosshair"
          className={cn(
            "absolute inset-y-0 w-px bg-border-strong transition-opacity ease-standard motion-reduce:transition-none",
            hover !== null ? "opacity-100 duration-150" : "opacity-0 duration-100",
          )}
          style={{ left: `${(x(active) / SPARK.width) * 100}%` }}
        />
        {/* The point is HTML so it stays round while the SVG stretches. */}
        <span
          aria-hidden
          data-slot="metric-delta-point"
          className="-translate-x-1/2 -translate-y-1/2 absolute size-2 rounded-full bg-accent ring-2 ring-surface"
          style={{ left: `${(x(active) / SPARK.width) * 100}%`, top: `${(y(activeValue) / SPARK.height) * 100}%` }}
        />
      </div>
      <p aria-hidden className="caption-5 flex justify-between gap-2 text-fg-subtle tabular-nums">
        <span className="truncate">{hover !== null ? (labels?.[hover] ?? `Point ${hover + 1}`) : (labels?.[0] ?? "")}</span>
        <span className={cn(hover !== null && "font-mono")}>{hover !== null ? format.format(activeValue) : (labels?.[last] ?? "")}</span>
      </p>
    </div>
  );
}
