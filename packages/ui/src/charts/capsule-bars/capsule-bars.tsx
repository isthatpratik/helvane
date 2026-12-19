"use client";

import { cn } from "@helvane/core";
import { type ComponentProps, type CSSProperties, type KeyboardEvent, useEffect, useId, useMemo, useRef, useState } from "react";

/* ─────────────────────────────────────────────────────────────────────────
 * Types
 * ───────────────────────────────────────────────────────────────────────── */

export interface CapsuleDatum {
  /** Stable key. */
  id: string;
  /** Short axis label, e.g. "Jul". Keep it to three or four characters. */
  label: string;
  /** Full name for the readout and the table, e.g. "July 2026". Falls back to `label`. */
  name?: string;
  /** Zero or more. Negative values draw as zero. */
  value: number;
}

export interface CapsuleBarsProps extends Omit<ComponentProps<"div">, "children"> {
  /** The columns, in axis order (oldest first for time). */
  data: CapsuleDatum[];
  /** Names the chart and captions the screen-reader table, e.g. "Deploys per month". */
  title: string;
  /** Unit text after the value in the header readout, e.g. "deploys". */
  unit?: string;
  /** `Intl.NumberFormat` options for values. */
  format?: Intl.NumberFormatOptions;
  /** BCP 47 locale for number formatting. Default "en-US", fixed so the server and the browser render the same text. */
  locale?: string;
  /** Top of the scale. Default: the largest value. */
  max?: number;
  /** Height of the plot in px. Rounded down to a whole number of segments. Default 176. */
  height?: number;
  /** Height of one segment, gap included, in px. Smaller is finer. Default 6 (a 4px tick and a 2px gap). */
  pitch?: number;
  /** Show the change against the previous column next to the readout. Default true. */
  showChange?: boolean;
  /** The highlighted column id (controlled). */
  activeId?: string;
  /** The highlighted column on first render (uncontrolled). Default: the last column. */
  defaultActiveId?: string;
  /** Called when hover, focus or an arrow key moves the highlight. */
  onActiveChange?: (id: string) => void;
}

/* ─────────────────────────────────────────────────────────────────────────
 * CapsuleBars
 *
 * A single series drawn as segmented meter columns. Each column is a stack
 * of short ticks on a ruled baseline; a value lights the ticks from the
 * bottom, so heights snap to a quiet, even rhythm. The exact value lives in
 * the readout, the value tag and the hidden table, not in the bar height.
 *
 * One column is highlighted in the accent. A mono tag sits at the top of
 * the plot with a hairline leader down to the column, and the header
 * readout counts to the new value when the highlight moves.
 * ───────────────────────────────────────────────────────────────────────── */

export function CapsuleBars({
  data,
  title,
  unit,
  format,
  locale = "en-US",
  max: maxProp,
  height = 176,
  pitch = 6,
  showChange = true,
  activeId: activeProp,
  defaultActiveId,
  onActiveChange,
  className,
  ...props
}: CapsuleBarsProps) {
  const id = useId();
  const plotRef = useRef<HTMLDivElement>(null);
  const [activeState, setActiveState] = useState(defaultActiveId ?? data[data.length - 1]?.id);
  const wanted = activeProp ?? activeState;
  // If the data changes and the id is gone, fall back to the last column.
  const active = data.some((d) => d.id === wanted) ? wanted : data[data.length - 1]?.id;
  const at = data.findIndex((d) => d.id === active);
  const activeDatum = data[at];
  const prevDatum = at > 0 ? data[at - 1] : undefined;

  const fmt = useMemo(() => new Intl.NumberFormat(locale, format), [locale, format]);
  const pct = useMemo(() => new Intl.NumberFormat(locale, { style: "percent", maximumFractionDigits: 0, signDisplay: "exceptZero" }), [locale]);
  const max = Math.max(maxProp ?? 0, ...data.map((d) => d.value), 0) || 1;

  // The plot is a whole number of segments tall, so the ticks line up with the baseline.
  const step = Math.max(3, Math.round(pitch));
  const count = Math.max(4, Math.floor(height / step));
  const plotHeight = count * step;

  // Columns fill from the baseline once, after the first paint.
  const [filled, setFilled] = useState(false);
  useEffect(() => {
    const frame = requestAnimationFrame(() => setFilled(true));
    return () => cancelAnimationFrame(frame);
  }, []);

  const readout = useTween(activeDatum?.value ?? 0, fmt);

  function activate(next: string) {
    if (next === active) return;
    setActiveState(next);
    onActiveChange?.(next);
  }

  // Roving focus: one tab stop, arrow keys walk the columns. Focus moves the highlight.
  function onKey(e: KeyboardEvent<HTMLDivElement>) {
    const buttons = Array.from(plotRef.current?.querySelectorAll<HTMLButtonElement>("button") ?? []);
    const i = buttons.indexOf(document.activeElement as HTMLButtonElement);
    if (i < 0) return;
    const map: Record<string, number> = { ArrowRight: i + 1, ArrowLeft: i - 1, Home: 0, End: buttons.length - 1 };
    const next = map[e.key];
    if (next === undefined) return;
    e.preventDefault();
    buttons[Math.min(buttons.length - 1, Math.max(0, next))]?.focus();
  }

  if (!data.length) {
    return (
      <div data-slot="capsule-bars" data-state="empty" className={cn("flex flex-col gap-2", className)} {...props}>
        <p className="title-4">{title}</p>
        <p className="body-6 text-fg-muted">No data to show yet.</p>
      </div>
    );
  }

  const change =
    showChange && activeDatum && prevDatum && prevDatum.value > 0
      ? `${pct.format((activeDatum.value - prevDatum.value) / prevDatum.value)} vs ${prevDatum.label}`
      : null;

  // The mask cuts every column into ticks, counted up from the baseline. Mask images use alpha only.
  const ticks = {
    maskImage: `repeating-linear-gradient(to top, #000 0 ${step - 2}px, transparent ${step - 2}px ${step}px)`,
    height: plotHeight,
  } satisfies CSSProperties;

  return (
    <div
      data-slot="capsule-bars"
      role="figure"
      aria-labelledby={`${id}-title`}
      className={cn("@container relative flex min-w-0 flex-col gap-5", className)}
      {...props}
    >
      <div className="flex flex-col gap-1">
        <p id={`${id}-title`} data-slot="capsule-bars-title" className="title-4 text-balance text-fg">
          {title}
        </p>
        {/* Always rendered, so the plot never moves when the highlight changes. */}
        <p data-slot="capsule-bars-readout" aria-hidden className="flex flex-wrap items-baseline gap-x-2">
          <span ref={readout.ref} className="display-3 text-fg tabular-nums" suppressHydrationWarning>
            {readout.initial}
          </span>
          {unit && <span className="caption-5 text-fg-muted">{unit}</span>}
          <span className="caption-5 text-fg-subtle tabular-nums">
            {activeDatum?.name ?? activeDatum?.label}
            {change && <span> · {change}</span>}
          </span>
        </p>
      </div>

      <div
        ref={plotRef}
        data-slot="capsule-bars-plot"
        role="group"
        aria-label={`${title}: columns`}
        onKeyDown={onKey}
        className="flex items-stretch gap-1 @sm:gap-2"
      >
        {data.map((d, i) => {
          const share = Math.min(1, Math.max(0, d.value / max));
          // Lit ticks: any value above zero lights at least one.
          const lit = d.value > 0 ? Math.max(1, Math.round(share * count)) : 0;
          const on = d.id === active;
          const edge = i === 0 ? "left-0" : i === data.length - 1 ? "right-0" : "left-1/2 -translate-x-1/2";
          return (
            <button
              key={d.id}
              type="button"
              data-slot="capsule-bars-column"
              data-state={on ? "active" : "idle"}
              tabIndex={on ? 0 : -1}
              aria-label={`${d.name ?? d.label}: ${fmt.format(d.value)}${unit ? ` ${unit}` : ""}`}
              aria-current={on || undefined}
              onPointerEnter={() => activate(d.id)}
              onFocus={() => activate(d.id)}
              onClick={() => activate(d.id)}
              className="group flex min-w-0 flex-1 cursor-default flex-col items-center rounded-control outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-4 focus-visible:ring-offset-surface"
            >
              {/* The tag row: reserved height, so the tag never pushes the plot. */}
              <span className="relative mb-1.5 block h-5 w-full">
                <span
                  aria-hidden
                  data-slot="capsule-bars-tag"
                  className={cn(
                    "caption-4 pointer-events-none absolute top-0 flex h-5 items-center whitespace-nowrap rounded-inner border border-border-strong bg-surface px-1.5 font-mono text-fg tabular-nums",
                    "transition-[opacity,translate] ease-standard motion-reduce:transition-none",
                    edge,
                    on ? "opacity-100 delay-75 duration-200" : "translate-y-0.5 opacity-0 duration-150",
                  )}
                >
                  {fmt.format(d.value)}
                </span>
              </span>

              <span className="relative block w-full max-w-6" style={{ height: plotHeight }}>
                {/* Leader: a hairline from the tag down to the top lit tick. Static height per column, only opacity moves. */}
                <span
                  aria-hidden
                  data-slot="capsule-bars-leader"
                  className={cn(
                    "absolute top-0 left-1/2 w-px -translate-x-1/2 bg-border-strong transition-opacity ease-standard motion-reduce:transition-none",
                    on ? "opacity-100 duration-200" : "opacity-0 duration-150",
                  )}
                  style={{ height: (count - lit) * step }}
                />
                <span data-slot="capsule-bars-track" className="absolute inset-x-0 bottom-0 overflow-hidden bg-tone-neutral-fill" style={ticks}>
                  {/* The fill is full height and slides up from below. Only `translate` moves, so the ticks never stretch. */}
                  <span
                    data-slot="capsule-bars-fill"
                    className="absolute inset-0 bg-fg-subtle transition-[translate] duration-500 ease-standard motion-reduce:transition-none"
                    style={{
                      translate: `0 ${filled ? (count - lit) * step : plotHeight}px`,
                      transitionDelay: filled ? `${Math.min(i * 24, 300)}ms` : "0ms",
                    }}
                  >
                    <span
                      className={cn(
                        "absolute inset-0 bg-accent transition-opacity ease-standard motion-reduce:transition-none",
                        on ? "opacity-100 duration-200" : "opacity-0 duration-150",
                      )}
                    />
                  </span>
                </span>
              </span>

              {/* Ruled baseline: one hairline across the plot, drawn per column so it follows the gaps. */}
              <span aria-hidden className="mt-1.5 block h-px w-full bg-border" />

              <span
                aria-hidden
                data-slot="capsule-bars-label"
                className={cn(
                  "caption-5 mt-2 w-full truncate text-center transition-[color] duration-200 ease-standard motion-reduce:transition-none",
                  on ? "text-fg" : "text-fg-subtle",
                )}
              >
                {/* With many columns in a narrow container, the label shortens to its first letter. */}
                {data.length > 8 ? (
                  <>
                    <span className="@sm:hidden">{d.label.slice(0, 1)}</span>
                    <span className="hidden @sm:inline">{d.label}</span>
                  </>
                ) : (
                  d.label
                )}
              </span>
            </button>
          );
        })}
      </div>

      <table data-slot="capsule-bars-table" className="sr-only">
        <caption>{title}</caption>
        <thead>
          <tr>
            <th scope="col">Period</th>
            <th scope="col">{unit ?? "Value"}</th>
          </tr>
        </thead>
        <tbody>
          {data.map((d) => (
            <tr key={d.id}>
              <th scope="row">{d.name ?? d.label}</th>
              <td>{fmt.format(d.value)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

/* ─────────────────────────────────────────────────────────────────────────
 * useTween
 *
 * Counts the readout from the old value to the new one. It writes text to
 * the element directly, so React does not re-render in the frame loop.
 * React renders the first value only and never updates the text node.
 * With reduced motion, the value cuts straight to the end.
 * ───────────────────────────────────────────────────────────────────────── */

const TWEEN_MS = 300;

function useTween(value: number, fmt: Intl.NumberFormat) {
  const ref = useRef<HTMLSpanElement>(null);
  const [initial] = useState(() => fmt.format(value));
  const from = useRef(value);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const start = from.current;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduce || start === value) {
      from.current = value;
      el.textContent = fmt.format(value);
      return;
    }
    const decimals = fmt.resolvedOptions().maximumFractionDigits ?? 0;
    const round = (n: number) => Math.round(n * 10 ** decimals) / 10 ** decimals;
    const t0 = performance.now();
    let frame = 0;
    const tick = (now: number) => {
      const t = Math.min(1, (now - t0) / TWEEN_MS);
      // Ease-out cubic, close to the standard curve.
      const k = 1 - (1 - t) ** 3;
      const current = start + (value - start) * k;
      from.current = current;
      el.textContent = fmt.format(round(current));
      if (t < 1) frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [value, fmt]);

  return { ref, initial };
}
