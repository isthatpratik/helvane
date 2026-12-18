"use client";

import { cn } from "@helvane/core";
import { type ComponentProps, type KeyboardEvent, useId, useMemo, useRef, useState } from "react";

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
  /** Height of the plot in px. Default 176. */
  height?: number;
  /** The highlighted column id (controlled). */
  activeId?: string;
  /** The highlighted column on first render (uncontrolled). Default: the last column. */
  defaultActiveId?: string;
  /** Called when hover, focus or an arrow key moves the highlight. */
  onActiveChange?: (id: string) => void;
}

/* ─────────────────────────────────────────────────────────────────────────
 * CapsuleBars
 * ───────────────────────────────────────────────────────────────────────── */

export function CapsuleBars({
  data,
  title,
  unit,
  format,
  locale = "en-US",
  max: maxProp,
  height = 176,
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
  const activeDatum = data.find((d) => d.id === active);

  const fmt = useMemo(() => new Intl.NumberFormat(locale, format), [locale, format]);
  const max = Math.max(maxProp ?? 0, ...data.map((d) => d.value), 0) || 1;

  function activate(next: string) {
    if (next === active) return;
    setActiveState(next);
    onActiveChange?.(next);
  }

  // Roving focus: one tab stop, arrow keys walk the columns. Focus moves the highlight.
  function onKey(e: KeyboardEvent<HTMLDivElement>) {
    const buttons = Array.from(plotRef.current?.querySelectorAll<HTMLButtonElement>("button") ?? []);
    const at = buttons.indexOf(document.activeElement as HTMLButtonElement);
    if (at < 0) return;
    const map: Record<string, number> = { ArrowRight: at + 1, ArrowLeft: at - 1, Home: 0, End: buttons.length - 1 };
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

  return (
    <div
      data-slot="capsule-bars"
      role="figure"
      aria-labelledby={`${id}-title`}
      className={cn("@container relative flex min-w-0 flex-col gap-4", className)}
      {...props}
    >
      <div className="flex flex-col gap-1">
        <p id={`${id}-title`} data-slot="capsule-bars-title" className="title-4 text-balance">
          {title}
        </p>
        {/* Always rendered, so the plot never moves when the highlight changes. */}
        <p data-slot="capsule-bars-readout" aria-hidden className="flex flex-wrap items-baseline gap-x-2">
          <span className="display-3 text-fg tabular-nums">{fmt.format(activeDatum?.value ?? 0)}</span>
          <span className="caption-5 text-fg-muted">
            {unit ? `${unit} · ` : ""}
            {activeDatum?.name ?? activeDatum?.label}
          </span>
        </p>
      </div>

      {/* pt-6 keeps room for the value tag above a full-height column. */}
      <div
        ref={plotRef}
        data-slot="capsule-bars-plot"
        role="group"
        aria-label={`${title}: columns`}
        onKeyDown={onKey}
        className="flex items-stretch gap-1 pt-6 @sm:gap-1.5"
      >
        {data.map((d, i) => {
          const share = Math.min(1, Math.max(0, d.value / max));
          const on = d.id === active;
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
              className="group flex min-w-0 flex-1 cursor-default flex-col items-center gap-2 rounded-control outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-surface"
            >
              {/* A size container: `100cqw` is the capsule width, the smallest height that still reads as a round dot. */}
              <span className="@container relative block w-full max-w-7" style={{ height }}>
                {/* Value tag: sits just above the capsule top. The edge columns align to the edge so it never overflows. */}
                <span
                  aria-hidden
                  data-slot="capsule-bars-tag"
                  className={cn(
                    "caption-4 pointer-events-none absolute z-10 mb-1.5 whitespace-nowrap rounded-inner bg-fg px-1.5 py-0.5 text-bg tabular-nums",
                    "transition-[opacity,translate] duration-150 ease-standard motion-reduce:transition-none",
                    i === 0 ? "left-0" : i === data.length - 1 ? "right-0" : "-translate-x-1/2 left-1/2",
                    on ? "opacity-100 delay-75 duration-200" : "translate-y-1 opacity-0",
                  )}
                  style={{ bottom: share > 0 ? `max(${share * 100}%, 100cqw)` : 0 }}
                >
                  {fmt.format(d.value)}
                </span>
                <span data-slot="capsule-bars-track" className="absolute inset-0 overflow-hidden rounded-full bg-tone-neutral-fill">
                  {/* The fill is a full-height capsule that slides down. Only `translate` moves, so the cap stays round. */}
                  <span
                    data-slot="capsule-bars-fill"
                    className="absolute inset-0 rounded-full bg-fg-subtle transition-[translate] duration-500 ease-standard motion-reduce:transition-none"
                    style={{ translate: share > 0 ? `0 min(${(1 - share) * 100}%, calc(100% - 100cqw))` : "0 100%" }}
                  >
                    <span
                      className={cn(
                        "absolute inset-0 rounded-full bg-accent transition-opacity ease-standard motion-reduce:transition-none",
                        on ? "opacity-100 duration-200" : "opacity-0 duration-150",
                      )}
                    />
                  </span>
                </span>
              </span>
              <span
                aria-hidden
                data-slot="capsule-bars-label"
                className={cn(
                  "caption-5 w-full truncate text-center transition-[color] duration-200 ease-standard motion-reduce:transition-none",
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
