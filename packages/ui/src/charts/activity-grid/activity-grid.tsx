"use client";

import { cn } from "@helvane/core";
import { type ComponentProps, type KeyboardEvent, useId, useMemo, useRef, useState } from "react";

/* ─────────────────────────────────────────────────────────────────────────
 * Types
 * ───────────────────────────────────────────────────────────────────────── */

export interface ActivityDay {
  /** The day as an ISO date, e.g. "2026-12-18". Days must be in order, one entry per day. */
  date: string;
  /** Zero or more. */
  value: number;
}

export interface ActivityGridProps extends Omit<ComponentProps<"div">, "children"> {
  /** One entry per day, oldest first. */
  data: ActivityDay[];
  /** Names the chart, e.g. "Deploys per day". */
  title: string;
  /** Singular and plural unit for the readout, e.g. `["deploy", "deploys"]`. */
  unit?: [singular: string, plural: string];
  /** First day of the week: 0 = Sunday, 1 = Monday. Default 1. */
  weekStart?: 0 | 1;
  /** Top of the scale. Default: the largest value. */
  max?: number;
  /** BCP 47 locale for dates and numbers. Default "en-US", fixed so the server and the browser render the same text. */
  locale?: string;
  /** Called when the pointer or the keyboard moves to a day. `null` when it leaves. */
  onActiveChange?: (day: ActivityDay | null) => void;
}

/* ─────────────────────────────────────────────────────────────────────────
 * Constants
 * ───────────────────────────────────────────────────────────────────────── */

/**
 * Five steps of one tone (the accent), light to strong. Step 0 is the empty track.
 * Mixed with `transparent`, so the steps sit right on any surface in both themes.
 */
const LEVELS = [
  "var(--hv-color-fg-faint)",
  "color-mix(in oklab, var(--hv-color-accent) 28%, transparent)",
  "color-mix(in oklab, var(--hv-color-accent) 52%, transparent)",
  "color-mix(in oklab, var(--hv-color-accent) 76%, transparent)",
  "var(--hv-color-accent)",
] as const;

const DAY_MS = 86_400_000;

/** Parse "YYYY-MM-DD" as UTC, so the weekday never depends on the reader's time zone. */
function utc(date: string) {
  const [y = 1970, m = 1, d = 1] = date.split("-").map(Number);
  return Date.UTC(y, m - 1, d);
}

interface Cell extends ActivityDay {
  index: number;
  level: number;
  time: number;
}

/* ─────────────────────────────────────────────────────────────────────────
 * ActivityGrid
 * ───────────────────────────────────────────────────────────────────────── */

export function ActivityGrid({
  data,
  title,
  unit = ["event", "events"],
  weekStart = 1,
  max: maxProp,
  locale = "en-US",
  onActiveChange,
  className,
  ...props
}: ActivityGridProps) {
  const id = useId();
  const gridRef = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState<number | null>(null);
  /** The one tab stop. It follows the last focused day. */
  const [tabStop, setTabStop] = useState(Math.max(0, data.length - 1));

  const num = useMemo(() => new Intl.NumberFormat(locale), [locale]);
  const dayFmt = useMemo(() => new Intl.DateTimeFormat(locale, { timeZone: "UTC", weekday: "short", month: "short", day: "numeric" }), [locale]);
  const longFmt = useMemo(() => new Intl.DateTimeFormat(locale, { timeZone: "UTC", weekday: "long", month: "long", day: "numeric", year: "numeric" }), [locale]);
  const monthFmt = useMemo(() => new Intl.DateTimeFormat(locale, { timeZone: "UTC", month: "short" }), [locale]);
  const weekdayFmt = useMemo(() => new Intl.DateTimeFormat(locale, { timeZone: "UTC", weekday: "short" }), [locale]);

  const { rows, weeks, months, total, offset } = useMemo(() => {
    const max = Math.max(maxProp ?? 0, ...data.map((d) => d.value), 0) || 1;
    const cells: Cell[] = data.map((d, index) => ({
      ...d,
      index,
      time: utc(d.date),
      level: d.value > 0 ? Math.min(4, Math.max(1, Math.ceil((d.value / max) * 4))) : 0,
    }));
    // Empty slots before the first day, so every column is one week.
    const offset = cells[0] ? (new Date(cells[0].time).getUTCDay() - weekStart + 7) % 7 : 0;
    const weeks = Math.ceil((offset + cells.length) / 7);
    const rows = Array.from({ length: 7 }, (_, r) => Array.from({ length: weeks }, (_, w) => cells[w * 7 + r - offset] ?? null));
    // A month label sits over the first week that holds the 1st of that month (or over week 0).
    const months = Array.from({ length: weeks }, (_, w) => {
      const week = cells.slice(Math.max(0, w * 7 - offset), w * 7 - offset + 7);
      const first = week.find((cell) => new Date(cell.time).getUTCDate() === 1) ?? (w === 0 ? week[0] : undefined);
      return first ? monthFmt.format(first.time) : "";
    });
    return { rows, weeks, months, offset, total: cells.reduce((s, cell) => s + cell.value, 0) };
  }, [data, maxProp, weekStart, monthFmt]);

  const count = (n: number) => `${num.format(n)} ${n === 1 ? unit[0] : unit[1]}`;
  const activeDay = active !== null ? data[active] : undefined;

  function activate(index: number | null) {
    setActive(index);
    onActiveChange?.(index === null ? null : (data[index] ?? null));
  }

  // Arrow keys walk the days: up and down by one day, left and right by one week.
  function onKey(e: KeyboardEvent<HTMLDivElement>) {
    const from = Number((document.activeElement as HTMLElement | null)?.dataset.index);
    if (Number.isNaN(from)) return;
    const last = data.length - 1;
    const column = Math.floor((from + offset) / 7);
    const map: Record<string, number> = {
      ArrowUp: from - 1,
      ArrowDown: from + 1,
      ArrowLeft: from - 7,
      ArrowRight: from + 7,
      Home: column * 7 - offset,
      End: column * 7 - offset + 6,
      PageUp: 0,
      PageDown: last,
    };
    const next = map[e.key];
    if (next === undefined) return;
    e.preventDefault();
    const to = Math.min(last, Math.max(0, next));
    gridRef.current?.querySelector<HTMLElement>(`[data-index="${to}"]`)?.focus();
  }

  if (!data.length) {
    return (
      <div data-slot="activity-grid" data-state="empty" className={cn("flex flex-col gap-2", className)} {...props}>
        <p className="title-4">{title}</p>
        <p className="body-6 text-fg-muted">No activity to show yet.</p>
      </div>
    );
  }

  // Weekday names for the row labels. 2024-01-07 was a Sunday.
  const weekdayName = (row: number) => weekdayFmt.format(Date.UTC(2024, 0, 7 + ((row + weekStart) % 7)));

  return (
    <div data-slot="activity-grid" className={cn("flex min-w-0 flex-col gap-4", className)} {...props}>
      <div className="flex flex-col gap-1">
        <p id={`${id}-title`} data-slot="activity-grid-title" className="title-4 text-balance">
          {title}
        </p>
        {/* The readout swaps text in place. One line is always reserved, so nothing below moves. */}
        <p data-slot="activity-grid-readout" aria-hidden className="caption-5 flex items-baseline gap-2 truncate text-fg-muted tabular-nums">
          {activeDay ? (
            <>
              <span className="text-fg">{count(activeDay.value)}</span>
              <span>{dayFmt.format(utc(activeDay.date))}</span>
            </>
          ) : (
            <>
              <span className="text-fg">{count(total)}</span>
              <span>in {num.format(data.length)} days</span>
            </>
          )}
        </p>
      </div>

      <div className="flex gap-2">
        <div aria-hidden data-slot="activity-grid-weekdays" className="flex flex-col gap-[3px] pt-5">
          {rows.map((_, r) => (
            <span key={r} className="caption-5 flex flex-1 items-center text-fg-subtle">
              {r % 2 === 0 ? weekdayName(r) : ""}
            </span>
          ))}
        </div>

        <div className="flex min-w-0 flex-1 flex-col gap-1">
          <div aria-hidden data-slot="activity-grid-months" className="flex h-4 gap-[3px]">
            {months.map((m, w) => (
              <span key={w} className="caption-5 min-w-0 max-w-4 flex-1 overflow-visible whitespace-nowrap text-fg-subtle">
                {m}
              </span>
            ))}
          </div>

          <div
            ref={gridRef}
            data-slot="activity-grid-cells"
            role="grid"
            aria-labelledby={`${id}-title`}
            aria-rowcount={7}
            aria-colcount={weeks}
            onKeyDown={onKey}
            onPointerLeave={() => activate(null)}
            className="flex flex-col gap-[3px]"
          >
            {rows.map((row, r) => (
              <div key={r} role="row" aria-label={weekdayName(r)} className="flex gap-[3px]">
                {row.map((cell, w) =>
                  cell ? (
                    <div
                      key={cell.date}
                      role="gridcell"
                      data-slot="activity-grid-cell"
                      data-index={cell.index}
                      data-level={cell.level}
                      data-state={active === cell.index ? "active" : "idle"}
                      tabIndex={cell.index === tabStop ? 0 : -1}
                      aria-label={`${longFmt.format(cell.time)}: ${count(cell.value)}`}
                      onPointerEnter={() => activate(cell.index)}
                      onFocus={() => {
                        setTabStop(cell.index);
                        activate(cell.index);
                      }}
                      onBlur={() => activate(null)}
                      // No transition: the highlight tracks the pointer 1:1 across many cells.
                      className="aspect-square min-w-0 max-w-4 flex-1 rounded-inner outline-none data-[state=active]:ring-[1.5px] data-[state=active]:ring-fg focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-1 focus-visible:ring-offset-surface"
                      style={{ background: LEVELS[cell.level] }}
                    />
                  ) : (
                    <div key={`pad-${w}`} role="gridcell" aria-hidden className="aspect-square min-w-0 max-w-4 flex-1" />
                  ),
                )}
              </div>
            ))}
          </div>
        </div>
      </div>

      <p data-slot="activity-grid-legend" className="caption-5 flex items-center justify-end gap-1.5 text-fg-subtle">
        <span>Less</span>
        {LEVELS.map((background, i) => (
          <span key={i} aria-hidden className="size-3 rounded-inner" style={{ background }} />
        ))}
        <span>More</span>
      </p>
    </div>
  );
}
