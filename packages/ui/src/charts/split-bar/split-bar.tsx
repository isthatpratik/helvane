"use client";

import { cn } from "@helvane/core";
import { type ComponentProps, useId, useMemo, useState } from "react";

/* ─────────────────────────────────────────────────────────────────────────
 * Types
 * ───────────────────────────────────────────────────────────────────────── */

export interface SplitDatum {
  /** Stable key. */
  id: string;
  /** Category name, e.g. "Paid search". */
  label: string;
  /** A positive number. Zero and negative values are left out. */
  value: number;
}

export interface SplitBarProps extends Omit<ComponentProps<"div">, "children"> {
  /** The parts, in the order you want them drawn. At most six; any more fold into "Other". */
  data: SplitDatum[];
  /** Names the chart and captions the table, e.g. "Signups by source". */
  title: string;
  /** Text after the total, e.g. "signups". */
  totalLabel?: string;
  /** Header for the first table column. Default "Category". */
  categoryHeader?: string;
  /** Header for the value column. Default "Value". */
  valueHeader?: string;
  /** Name of the folded remainder. Default "Other". */
  otherLabel?: string;
  /** `Intl.NumberFormat` options for values. */
  format?: Intl.NumberFormatOptions;
  /** BCP 47 locale for number formatting. Default "en-US", fixed so the server and the browser render the same text. */
  locale?: string;
  /** The highlighted category id (controlled). `null` = none. */
  activeId?: string | null;
  /** The highlighted category on first render (uncontrolled). */
  defaultActiveId?: string | null;
  /** Called when the user pins or unpins a category. */
  onActiveChange?: (id: string | null) => void;
}

/** Categorical slots in fixed order. Colour follows the position in `data`. */
const COLORS = [
  "var(--hv-chart-1)",
  "var(--hv-chart-2)",
  "var(--hv-chart-3)",
  "var(--hv-chart-4)",
  "var(--hv-chart-5)",
  "var(--hv-chart-6)",
] as const;
const OTHER_COLOR = "var(--hv-color-fg-subtle)";
const OTHER_ID = "__other";

/* ─────────────────────────────────────────────────────────────────────────
 * SplitBar
 * ───────────────────────────────────────────────────────────────────────── */

export function SplitBar({
  data,
  title,
  totalLabel,
  categoryHeader = "Category",
  valueHeader = "Value",
  otherLabel = "Other",
  format,
  locale = "en-US",
  activeId: activeProp,
  defaultActiveId = null,
  onActiveChange,
  className,
  ...props
}: SplitBarProps) {
  const id = useId();
  const [pinnedState, setPinnedState] = useState<string | null>(defaultActiveId);
  const [preview, setPreview] = useState<string | null>(null);
  const pinned = activeProp !== undefined ? activeProp : pinnedState;
  const active = preview ?? pinned;

  const fmt = useMemo(() => new Intl.NumberFormat(locale, format), [locale, format]);
  const pct = useMemo(() => new Intl.NumberFormat(locale, { style: "percent", minimumFractionDigits: 1, maximumFractionDigits: 1 }), [locale]);

  const { parts, total } = useMemo(() => {
    const valid = data.filter((d) => d.value > 0);
    const fold = valid.length > 6;
    const kept = fold ? valid.slice(0, 5) : valid;
    const rest = fold ? valid.slice(5) : [];
    const list = kept.map((d, i) => ({ ...d, color: COLORS[i] ?? OTHER_COLOR, other: false }));
    if (rest.length) list.push({ id: OTHER_ID, label: otherLabel, value: rest.reduce((s, d) => s + d.value, 0), color: OTHER_COLOR, other: true });
    return { parts: list, total: valid.reduce((s, d) => s + d.value, 0) };
  }, [data, otherLabel]);

  function togglePin(partId: string) {
    const next = pinned === partId ? null : partId;
    setPinnedState(next);
    onActiveChange?.(next);
  }

  if (!parts.length) {
    return (
      <div data-slot="split-bar" data-state="empty" className={cn("flex flex-col gap-2", className)} {...props}>
        <p className="title-4">{title}</p>
        <p className="body-6 text-fg-muted">No data to show yet.</p>
      </div>
    );
  }

  return (
    <div data-slot="split-bar" role="figure" aria-labelledby={`${id}-title`} className={cn("flex min-w-0 flex-col gap-4", className)} {...props}>
      <div className="flex flex-col gap-1">
        <p id={`${id}-title`} data-slot="split-bar-title" className="title-4 text-balance">
          {title}
        </p>
        <p data-slot="split-bar-total" className="flex flex-wrap items-baseline gap-x-2">
          <span className="display-3 text-fg tabular-nums">{fmt.format(total)}</span>
          {totalLabel && <span className="caption-5 text-fg-muted">{totalLabel}</span>}
        </p>
      </div>

      {/* Bar: visual only. The table below is the readable form. Widths do not animate: they are layout. */}
      <div data-slot="split-bar-bar" aria-hidden onPointerLeave={() => setPreview(null)} className="flex h-3 gap-1">
        {parts.map((p) => {
          const dim = active !== null && active !== p.id;
          return (
            <span
              key={p.id}
              data-slot="split-bar-segment"
              data-state={active === p.id ? "active" : dim ? "dimmed" : "idle"}
              onPointerEnter={() => setPreview(p.id)}
              onClick={() => togglePin(p.id)}
              className={cn(
                "min-w-1.5 rounded-full transition-[opacity,scale] duration-300 ease-standard motion-reduce:transition-none",
                dim && "opacity-25",
                active === p.id && "scale-y-[1.34]",
              )}
              style={{
                flexGrow: p.value,
                flexBasis: 0,
                // "Other" is hatched, so it differs by texture as well as colour.
                background: p.other ? `repeating-linear-gradient(135deg, ${p.color} 0 2px, transparent 2px 4px)` : p.color,
              }}
            />
          );
        })}
      </div>

      <table data-slot="split-bar-table" className="w-full border-collapse" onPointerLeave={() => setPreview(null)}>
        <caption className="sr-only">{title}</caption>
        <thead>
          <tr className="label-mono text-fg-subtle">
            <th scope="col" className="pb-2 text-left font-[inherit]">
              {categoryHeader}
            </th>
            <th scope="col" className="pb-2 text-right font-[inherit]">
              {valueHeader}
            </th>
            <th scope="col" className="w-16 pb-2 text-right font-[inherit]">
              Share
            </th>
          </tr>
        </thead>
        <tbody>
          {parts.map((p) => {
            const dim = active !== null && active !== p.id;
            return (
              <tr
                key={p.id}
                data-slot="split-bar-row"
                data-state={active === p.id ? "active" : dim ? "dimmed" : "idle"}
                onPointerEnter={() => setPreview(p.id)}
                className={cn(
                  "body-6 border-border border-t transition-opacity duration-200 ease-standard motion-reduce:transition-none",
                  dim && "opacity-50",
                )}
              >
                <th scope="row" className="max-w-0 w-full py-0 text-left font-normal">
                  <button
                    type="button"
                    data-slot="split-bar-row-button"
                    aria-pressed={pinned === p.id}
                    onFocus={() => setPreview(p.id)}
                    onBlur={() => setPreview(null)}
                    onClick={() => togglePin(p.id)}
                    className="group flex w-full min-w-0 items-center gap-2.5 rounded-inner py-2 text-left outline-none pointer-coarse:min-h-11 focus-visible:ring-2 focus-visible:ring-ring"
                  >
                    <span
                      aria-hidden
                      className="h-3 w-1 shrink-0 rounded-full transition-[scale] duration-200 ease-standard group-aria-pressed:scale-y-[1.34] motion-reduce:transition-none"
                      style={{ background: p.color }}
                    />
                    <span className="min-w-0 truncate" title={p.label}>
                      {p.label}
                    </span>
                  </button>
                </th>
                <td className="whitespace-nowrap pl-3 text-right font-mono text-fg-muted tabular-nums">{fmt.format(p.value)}</td>
                <td className="whitespace-nowrap pl-3 text-right font-mono text-fg-subtle tabular-nums">{pct.format(p.value / total)}</td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
