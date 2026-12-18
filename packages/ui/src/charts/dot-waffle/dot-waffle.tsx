"use client";

import { cn } from "@helvane/core";
import { type ComponentProps, type KeyboardEvent, useId, useMemo, useRef, useState } from "react";

/* ─────────────────────────────────────────────────────────────────────────
 * Types
 * ───────────────────────────────────────────────────────────────────────── */

export interface WaffleDatum {
  /** Stable key. */
  id: string;
  /** Category name, e.g. "Chrome". */
  label: string;
  /** A positive number. Zero and negative values are left out. */
  value: number;
}

export interface DotWaffleProps extends Omit<ComponentProps<"div">, "children"> {
  /** The parts. Largest first reads best. After `maxCategories`, the rest fold into "Other". */
  data: WaffleDatum[];
  /** Names the chart and captions the screen-reader table, e.g. "Sessions by browser". */
  title: string;
  /** `Intl.NumberFormat` options for values. */
  format?: Intl.NumberFormatOptions;
  /** BCP 47 locale for number formatting. Default "en-US", fixed so the server and the browser render the same text. */
  locale?: string;
  /** Categories that get their own colour, 1 to 6. Default 6. */
  maxCategories?: number;
  /** Name of the folded remainder. Default "Other". */
  otherLabel?: string;
  /** Width of the dot grid in px. The grid never grows wider than its container. Default 180. */
  size?: number;
  /** The highlighted category id (controlled). `null` = none. */
  activeId?: string | null;
  /** The highlighted category on first render (uncontrolled). */
  defaultActiveId?: string | null;
  /** Called when the user pins or unpins a category. */
  onActiveChange?: (id: string | null) => void;
}

/* ─────────────────────────────────────────────────────────────────────────
 * Constants
 * ───────────────────────────────────────────────────────────────────────── */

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
const DOTS = 100;

interface Part extends WaffleDatum {
  color: string;
  other: boolean;
  share: number;
  /** Dots out of 100, by the largest-remainder method, so the grid always sums to 100. */
  dots: number;
}

function allocate(parts: Omit<Part, "dots" | "share">[]): Part[] {
  const total = parts.reduce((s, p) => s + p.value, 0);
  const exact = parts.map((p) => (p.value / total) * DOTS);
  const dots = exact.map(Math.floor);
  let left = DOTS - dots.reduce((s, n) => s + n, 0);
  const order = exact.map((e, i) => ({ i, rest: e - Math.floor(e) })).sort((a, b) => b.rest - a.rest);
  for (const { i } of order) {
    if (left <= 0) break;
    dots[i] = (dots[i] ?? 0) + 1;
    left -= 1;
  }
  return parts.map((p, i) => ({ ...p, share: p.value / total, dots: dots[i] ?? 0 }));
}

/* ─────────────────────────────────────────────────────────────────────────
 * DotWaffle
 * ───────────────────────────────────────────────────────────────────────── */

export function DotWaffle({
  data,
  title,
  format,
  locale = "en-US",
  maxCategories = 6,
  otherLabel = "Other",
  size = 180,
  activeId: activeProp,
  defaultActiveId = null,
  onActiveChange,
  className,
  ...props
}: DotWaffleProps) {
  const id = useId();
  const legendRef = useRef<HTMLUListElement>(null);
  const [pinnedState, setPinnedState] = useState<string | null>(defaultActiveId);
  const [preview, setPreview] = useState<string | null>(null);
  const pinned = activeProp !== undefined ? activeProp : pinnedState;
  const active = preview ?? pinned;

  const fmt = useMemo(() => new Intl.NumberFormat(locale, format), [locale, format]);
  const pct = useMemo(() => new Intl.NumberFormat(locale, { style: "percent", minimumFractionDigits: 1, maximumFractionDigits: 1 }), [locale]);

  const parts = useMemo(() => {
    const cap = Math.min(6, Math.max(1, maxCategories));
    const valid = data.filter((d) => d.value > 0);
    const fold = valid.length > cap;
    const kept = fold ? valid.slice(0, cap - 1) : valid;
    const rest = fold ? valid.slice(cap - 1) : [];
    const list = kept.map((d, i) => ({ ...d, color: COLORS[i] ?? OTHER_COLOR, other: false }));
    if (rest.length) list.push({ id: OTHER_ID, label: otherLabel, value: rest.reduce((s, d) => s + d.value, 0), color: OTHER_COLOR, other: true });
    return list.length ? allocate(list) : [];
  }, [data, maxCategories, otherLabel]);

  // One entry per dot, in reading order.
  const cells = useMemo(() => parts.flatMap((p) => Array.from({ length: p.dots }, () => p)), [parts]);
  const activePart = parts.find((p) => p.id === active);

  function togglePin(partId: string) {
    const next = pinned === partId ? null : partId;
    setPinnedState(next);
    onActiveChange?.(next);
  }

  function onLegendKey(e: KeyboardEvent<HTMLUListElement>) {
    const buttons = Array.from(legendRef.current?.querySelectorAll<HTMLButtonElement>("button") ?? []);
    const at = buttons.indexOf(document.activeElement as HTMLButtonElement);
    if (at < 0) return;
    const map: Record<string, number> = { ArrowDown: at + 1, ArrowRight: at + 1, ArrowUp: at - 1, ArrowLeft: at - 1, Home: 0, End: buttons.length - 1 };
    const next = map[e.key];
    if (next === undefined) return;
    e.preventDefault();
    buttons[(next + buttons.length) % buttons.length]?.focus();
  }

  if (!parts.length) {
    return (
      <div data-slot="dot-waffle" data-state="empty" className={cn("flex flex-col gap-2", className)} {...props}>
        <p className="title-4">{title}</p>
        <p className="body-6 text-fg-muted">No data to show yet.</p>
      </div>
    );
  }

  return (
    <div
      data-slot="dot-waffle"
      role="figure"
      aria-labelledby={`${id}-title`}
      className={cn("@container relative flex min-w-0 flex-col gap-5", className)}
      {...props}
    >
      <p id={`${id}-title`} data-slot="dot-waffle-title" className="title-4 text-balance">
        {title}
      </p>

      <div className="flex flex-col gap-6 @md:flex-row @md:items-start @md:gap-8">
        <div className="flex w-full shrink-0 flex-col gap-3" style={{ maxWidth: size }}>
          {/* Grid: visual only. The table below carries the same data for screen readers. */}
          <div
            data-slot="dot-waffle-grid"
            aria-hidden
            onPointerLeave={() => setPreview(null)}
            className="grid w-full grid-cols-10 gap-1"
          >
            {cells.map((p, i) => {
              const dim = active !== null && active !== p.id;
              return (
                <span
                  key={i}
                  data-slot="dot-waffle-dot"
                  data-state={active === p.id ? "active" : dim ? "dimmed" : "idle"}
                  onPointerEnter={() => setPreview(p.id)}
                  onClick={() => togglePin(p.id)}
                  className={cn(
                    "aspect-square rounded-full transition-[opacity,scale] duration-300 ease-standard motion-reduce:transition-none",
                    dim && "scale-75 opacity-25",
                    // "Other" is a ring, so it differs by shape as well as colour.
                    p.other && "border-[1.5px] border-current bg-transparent!",
                  )}
                  style={{ background: p.color, color: p.color }}
                />
              );
            })}
          </div>
          {/* The caption swaps text in place: one line is always reserved. */}
          <p data-slot="dot-waffle-caption" aria-hidden className="label-mono truncate text-fg-subtle tabular-nums">
            {activePart ? `${activePart.dots} of 100 · ${activePart.label}` : "1 dot = 1%"}
          </p>
        </div>

        <ul
          ref={legendRef}
          data-slot="dot-waffle-legend"
          aria-label={`${title}: categories`}
          onKeyDown={onLegendKey}
          onPointerLeave={() => setPreview(null)}
          className="-mx-2 flex min-w-0 flex-1 flex-col gap-0.5 @md:mx-0"
        >
          {parts.map((p) => (
            <li key={p.id}>
              <button
                type="button"
                data-slot="dot-waffle-legend-item"
                data-state={active === p.id ? "active" : active ? "dimmed" : "idle"}
                aria-pressed={pinned === p.id}
                onPointerEnter={() => setPreview(p.id)}
                onFocus={() => setPreview(p.id)}
                onBlur={() => setPreview(null)}
                onClick={() => togglePin(p.id)}
                className={cn(
                  "body-6 flex w-full items-center gap-3 rounded-control px-2 py-1.5 text-left outline-none pointer-coarse:min-h-11",
                  "transition-[background-color,opacity,scale] duration-200 ease-standard motion-reduce:transition-none",
                  "hover:bg-tone-neutral-fill focus-visible:ring-2 focus-visible:ring-ring active:scale-[0.98] aria-pressed:bg-tone-neutral-fill",
                  active !== null && active !== p.id && "opacity-50",
                )}
              >
                <span
                  aria-hidden
                  className={cn("size-2.5 shrink-0 rounded-full", p.other && "border-[1.5px] border-current bg-transparent!")}
                  style={{ background: p.color, color: p.color }}
                />
                <span className="min-w-0 flex-1 truncate" title={p.label}>
                  {p.label}
                </span>
                <span className="font-mono text-fg-muted tabular-nums">{fmt.format(p.value)}</span>
                <span className="w-12 text-right font-mono text-fg-subtle tabular-nums">{pct.format(p.share)}</span>
              </button>
            </li>
          ))}
        </ul>
      </div>

      <table data-slot="dot-waffle-table" className="sr-only">
        <caption>{title}</caption>
        <thead>
          <tr>
            <th scope="col">Category</th>
            <th scope="col">Value</th>
            <th scope="col">Share</th>
          </tr>
        </thead>
        <tbody>
          {parts.map((p) => (
            <tr key={p.id}>
              <th scope="row">{p.label}</th>
              <td>{fmt.format(p.value)}</td>
              <td>{pct.format(p.share)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
