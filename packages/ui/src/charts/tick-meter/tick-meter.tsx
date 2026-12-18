"use client";

import { cn } from "@helvane/core";
import { CircleAlert } from "runeicons-react";
import { type ComponentProps, useId, useMemo } from "react";

/* ─────────────────────────────────────────────────────────────────────────
 * Types
 * ───────────────────────────────────────────────────────────────────────── */

export type TickMeterStatus = "ok" | "near" | "over";

export interface TickMeterRow {
  /** Stable key. */
  id: string;
  /** What is measured, e.g. "Build minutes". */
  label: string;
  /** The amount used. */
  value: number;
  /** The limit the value is a share of. */
  limit: number;
  /** A short status note under the meter, e.g. "Resets on Jan 1". The default note names the share that is left. */
  note?: string;
  /** `Intl.NumberFormat` options for this row. Falls back to the `format` prop. */
  format?: Intl.NumberFormatOptions;
}

export interface TickMeterProps extends Omit<ComponentProps<"div">, "children"> {
  /** The rows, most important first. */
  rows: TickMeterRow[];
  /** Names the list, e.g. "Usage this month". */
  title?: string;
  /** Ticks per meter. Default 48. Fewer ticks suit narrow columns. */
  ticks?: number;
  /** The share (0 to 1) where a row counts as near its limit. Default 0.85. */
  nearAt?: number;
  /** `Intl.NumberFormat` options for values. */
  format?: Intl.NumberFormatOptions;
  /** BCP 47 locale for number formatting. Default "en-US", fixed so the server and the browser render the same text. */
  locale?: string;
}

/* ─────────────────────────────────────────────────────────────────────────
 * TickMeter
 * ───────────────────────────────────────────────────────────────────────── */

export function TickMeter({ rows, title, ticks = 48, nearAt = 0.85, format, locale = "en-US", className, ...props }: TickMeterProps) {
  const id = useId();
  const pct = useMemo(() => new Intl.NumberFormat(locale, { style: "percent", maximumFractionDigits: 0 }), [locale]);
  const count = Math.max(4, Math.round(ticks));

  return (
    <div data-slot="tick-meter" className={cn("flex min-w-0 flex-col gap-4", className)} {...props}>
      {title && (
        <p id={`${id}-title`} data-slot="tick-meter-title" className="title-4 text-balance">
          {title}
        </p>
      )}
      <ul aria-labelledby={title ? `${id}-title` : undefined} className="flex flex-col">
        {rows.map((row) => {
          const fmt = new Intl.NumberFormat(locale, row.format ?? format);
          const share = row.limit > 0 ? Math.max(0, row.value / row.limit) : 0;
          const status: TickMeterStatus = share > 1 ? "over" : share >= nearAt ? "near" : "ok";
          // Any use above zero lights at least one tick.
          const filled = Math.min(count, share > 0 ? Math.max(1, Math.round(share * count)) : 0);
          const used = `${fmt.format(row.value)} of ${fmt.format(row.limit)}`;
          const note =
            row.note ?? (status === "over" ? `${pct.format(share - 1)} over the limit` : `${pct.format(Math.max(0, 1 - share))} left`);

          return (
            <li
              key={row.id}
              data-slot="tick-meter-row"
              data-state={status}
              className="flex flex-col gap-2 border-border border-t py-4 first:border-t-0 first:pt-0 last:pb-0"
            >
              <div className="flex items-baseline justify-between gap-3">
                <span id={`${id}-${row.id}`} className="body-6 min-w-0 truncate text-fg" title={row.label}>
                  {row.label}
                </span>
                <span aria-hidden className="caption-5 shrink-0 font-mono text-fg-muted tabular-nums">
                  <span className="text-fg">{fmt.format(row.value)}</span> / {fmt.format(row.limit)}
                </span>
              </div>

              <div
                data-slot="tick-meter-track"
                role="meter"
                aria-labelledby={`${id}-${row.id}`}
                aria-valuemin={0}
                aria-valuemax={row.limit}
                aria-valuenow={row.value}
                aria-valuetext={`${used}, ${pct.format(share)}. ${note}`}
                className="flex h-5 justify-between"
              >
                {Array.from({ length: count }, (_, i) => {
                  const on = i < filled;
                  // The newest tick is the accent: it marks where the value is now.
                  const head = on && i === filled - 1 && status !== "over";
                  return (
                    <span key={i} data-slot="tick-meter-tick" data-state={on ? "on" : "off"} className="relative w-0.75 shrink rounded-full bg-fg-faint">
                      <span
                        className={cn(
                          "absolute inset-0 rounded-full ease-standard motion-reduce:transition-none motion-reduce:delay-0!",
                          // Ticks fill in order and empty faster, all together.
                          "transition-[opacity,background-color]",
                          on ? "opacity-100 duration-200" : "opacity-0 duration-100",
                          status === "over" ? "bg-tone-danger-fg" : head ? "bg-accent" : "bg-fg",
                        )}
                        style={{ transitionDelay: on ? `${Math.min(i * 6, 240)}ms` : undefined }}
                      />
                    </span>
                  );
                })}
              </div>

              <p
                data-slot="tick-meter-note"
                className={cn(
                  "caption-5 flex items-center justify-between gap-3",
                  status === "over" ? "text-tone-danger-fg" : status === "near" ? "text-tone-warning-fg" : "text-fg-muted",
                )}
              >
                <span className="flex min-w-0 items-center gap-1.5">
                  {status !== "ok" && (
                    <span aria-hidden className="inline-flex shrink-0">
                      <CircleAlert size={14} />
                    </span>
                  )}
                  <span className="truncate" title={note}>
                    {status === "near" && !row.note ? `Near the limit · ${note}` : note}
                  </span>
                </span>
                <span aria-hidden className="shrink-0 font-mono text-fg-subtle tabular-nums">
                  {pct.format(share)}
                </span>
              </p>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
