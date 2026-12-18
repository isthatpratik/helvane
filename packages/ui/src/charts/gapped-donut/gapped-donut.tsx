"use client";

import { cn } from "@helvane/core";
import { type ComponentProps, type KeyboardEvent, useEffect, useId, useLayoutEffect, useMemo, useRef, useState } from "react";

/* ─────────────────────────────────────────────────────────────────────────
 * Types
 * ───────────────────────────────────────────────────────────────────────── */

export interface DonutDatum {
  /** Stable key. */
  id: string;
  /** Category name, e.g. "Build". */
  label: string;
  /** A positive number. Zero and negative values are left out. */
  value: number;
}

export interface GappedDonutProps extends Omit<ComponentProps<"div">, "children"> {
  /** The parts. Largest first reads best. After `maxCategories`, the rest fold into "Other". */
  data: DonutDatum[];
  /** Names the chart and captions the screen-reader table, e.g. "Build minutes by stage". */
  title: string;
  /** Text under the total in the centre, e.g. "minutes". */
  totalLabel?: string;
  /** `Intl.NumberFormat` options for values. */
  format?: Intl.NumberFormatOptions;
  /** BCP 47 locale for number formatting. Default "en-US", fixed so the server and the browser render the same text. */
  locale?: string;
  /** Categories that get their own colour, 1 to 6. Default 6. */
  maxCategories?: number;
  /** Name of the folded remainder. Default "Other". */
  otherLabel?: string;
  /** Diameter in px. The chart never grows wider than its container. Default 200. */
  size?: number;
  /** Ring thickness in px. Default 14. */
  thickness?: number;
  /** Space between slices in px, measured along the ring. Default 4. */
  gap?: number;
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

/**
 * Categorical slots, in fixed order, built only from theme tokens. The order was checked with a
 * colour-vision validator: no adjacent pair falls under the normal-vision floor. Some pairs sit in
 * the colour-blind 6–8 ΔE band, so every slice also has a legend label and a value (never colour alone).
 */
export const DONUT_COLORS = [
  "var(--hv-chart-1)",
  "var(--hv-chart-2)",
  "var(--hv-chart-3)",
  "var(--hv-chart-4)",
  "var(--hv-chart-5)",
  "var(--hv-chart-6)",
] as const;

/** "Other" is grey and dotted: the halftone motif doubles as a texture cue. */
const OTHER_COLOR = "var(--hv-color-fg-subtle)";
const OTHER_ID = "__other";

/** Dim level for slices that are not highlighted. */
const DIM = 0.25;

/* ─────────────────────────────────────────────────────────────────────────
 * Geometry
 * ───────────────────────────────────────────────────────────────────────── */

interface Slice extends DonutDatum {
  color: string;
  share: number;
  other: boolean;
  /** SVG path along the ring centre line, or null for a slice too small to draw as an arc. */
  d: string | null;
  /** Centre of a tiny slice, drawn as a dot. */
  dot: { x: number; y: number };
}

function point(c: number, r: number, angle: number) {
  return { x: c + r * Math.cos(angle), y: c + r * Math.sin(angle) };
}

function buildSlices(parts: (DonutDatum & { color: string; other: boolean })[], size: number, thickness: number, gap: number) {
  const total = parts.reduce((s, p) => s + p.value, 0);
  const c = size / 2;
  const r = c - thickness / 2;
  // Round caps reach thickness/2 past each end, so trim that plus half the gap from both ends.
  const trim = parts.length > 1 ? (gap / 2 + thickness / 2) / r : 0;
  let start = -Math.PI / 2;

  return parts.map((p): Slice => {
    const sweep = (p.value / total) * Math.PI * 2;
    const a0 = start + trim;
    const a1 = start + sweep - trim;
    const mid = start + sweep / 2;
    start += sweep;
    let d: string | null = null;
    if (parts.length === 1) {
      // A full ring: two half arcs, because one arc cannot start and end at the same point.
      const top = point(c, r, -Math.PI / 2);
      const bottom = point(c, r, Math.PI / 2);
      d = `M${top.x} ${top.y}A${r} ${r} 0 1 1 ${bottom.x} ${bottom.y}A${r} ${r} 0 1 1 ${top.x} ${top.y}`;
    } else if (a1 > a0) {
      const from = point(c, r, a0);
      const to = point(c, r, a1);
      const large = a1 - a0 > Math.PI ? 1 : 0;
      d = `M${from.x.toFixed(2)} ${from.y.toFixed(2)}A${r} ${r} 0 ${large} 1 ${to.x.toFixed(2)} ${to.y.toFixed(2)}`;
    }
    return { ...p, share: p.value / total, d, dot: point(c, r, mid) };
  });
}

/* ─────────────────────────────────────────────────────────────────────────
 * GappedDonut
 * ───────────────────────────────────────────────────────────────────────── */

export function GappedDonut({
  data,
  title,
  totalLabel = "total",
  format,
  locale = "en-US",
  maxCategories = 6,
  otherLabel = "Other",
  size = 200,
  thickness = 14,
  gap = 4,
  activeId: activeProp,
  defaultActiveId = null,
  onActiveChange,
  className,
  ...props
}: GappedDonutProps) {
  const id = useId();
  const [pinnedState, setPinnedState] = useState<string | null>(defaultActiveId);
  const [preview, setPreview] = useState<string | null>(null);
  const pinned = activeProp !== undefined ? activeProp : pinnedState;
  const active = preview ?? pinned;
  const legendRef = useRef<HTMLUListElement>(null);

  const fmt = useMemo(() => new Intl.NumberFormat(locale, format), [locale, format]);
  // One fixed decimal, so the share column lines up.
  const pct = useMemo(() => new Intl.NumberFormat(locale, { style: "percent", minimumFractionDigits: 1, maximumFractionDigits: 1 }), [locale]);

  const { slices, total } = useMemo(() => {
    const cap = Math.min(6, Math.max(1, maxCategories));
    const valid = data.filter((d) => d.value > 0);
    // Fold only when it saves a slot: 7 categories with a cap of 6 become 5 + Other.
    const fold = valid.length > cap;
    const kept = fold ? valid.slice(0, cap - 1) : valid;
    const rest = fold ? valid.slice(cap - 1) : [];
    const parts = kept.map((d, i) => ({ ...d, color: DONUT_COLORS[i] ?? OTHER_COLOR, other: false }));
    if (rest.length) {
      parts.push({ id: OTHER_ID, label: otherLabel, value: rest.reduce((s, d) => s + d.value, 0), color: OTHER_COLOR, other: true });
    }
    return {
      slices: parts.length ? buildSlices(parts, size, thickness, gap) : [],
      total: valid.reduce((s, d) => s + d.value, 0),
    };
  }, [data, maxCategories, otherLabel, size, thickness, gap]);

  const activeSlice = slices.find((s) => s.id === active);

  function togglePin(sliceId: string) {
    const next = pinned === sliceId ? null : sliceId;
    setPinnedState(next);
    onActiveChange?.(next);
  }

  // Arrow keys move focus between legend buttons (roving focus inside one list).
  function onLegendKey(e: KeyboardEvent<HTMLUListElement>) {
    const buttons = Array.from(legendRef.current?.querySelectorAll<HTMLButtonElement>("button") ?? []);
    const at = buttons.indexOf(document.activeElement as HTMLButtonElement);
    if (at < 0) return;
    const map: Record<string, number> = {
      ArrowDown: at + 1,
      ArrowRight: at + 1,
      ArrowUp: at - 1,
      ArrowLeft: at - 1,
      Home: 0,
      End: buttons.length - 1,
    };
    const next = map[e.key];
    if (next === undefined) return;
    e.preventDefault();
    buttons[(next + buttons.length) % buttons.length]?.focus();
  }

  const c = size / 2;

  if (!slices.length) {
    return (
      <div data-slot="gapped-donut" data-state="empty" className={cn("flex flex-col gap-2", className)} {...props}>
        <p className="title-4">{title}</p>
        <p className="body-6 text-fg-muted">No data to show yet.</p>
      </div>
    );
  }

  return (
    <div
      data-slot="gapped-donut"
      role="figure"
      aria-labelledby={`${id}-title`}
      className={cn("@container relative flex flex-col gap-5", className)}
      {...props}
    >
      <p id={`${id}-title`} data-slot="gapped-donut-title" className="title-4 text-balance">
        {title}
      </p>

      <div className="flex flex-col items-center gap-6 @md:flex-row @md:items-center @md:gap-8">
        {/* Chart: visual only. The table below carries the same data for screen readers. */}
        <div data-slot="gapped-donut-chart" aria-hidden className="relative aspect-square w-full shrink-0" style={{ maxWidth: size }}>
          <svg viewBox={`0 0 ${size} ${size}`} className="block size-full overflow-visible" onPointerLeave={() => setPreview(null)}>
            <circle cx={c} cy={c} r={c - thickness / 2} fill="none" stroke="var(--hv-color-fg-faint)" strokeWidth={1} />
            {slices.map((s) => {
              const dim = active !== null && active !== s.id;
              const shared = {
                "data-slot": "gapped-donut-slice",
                "data-state": active === s.id ? "active" : dim ? "dimmed" : "idle",
                className: "cursor-pointer transition-opacity duration-300 ease-standard motion-reduce:transition-none",
                style: { opacity: dim ? DIM : 1 },
                onPointerEnter: () => setPreview(s.id),
                onClick: () => togglePin(s.id),
              };
              return s.d ? (
                <path
                  key={s.id}
                  {...shared}
                  d={s.d}
                  fill="none"
                  stroke={s.color}
                  strokeWidth={thickness}
                  strokeLinecap="round"
                  strokeDasharray={s.other ? `0 ${thickness * 1.5}` : undefined}
                  pointerEvents="stroke"
                />
              ) : (
                <circle key={s.id} {...shared} cx={s.dot.x} cy={s.dot.y} r={Math.max(2, thickness / 4)} fill={s.color} />
              );
            })}
          </svg>
          <div data-slot="gapped-donut-center" className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center gap-0.5 text-center">
            {/* The number rolls between the total and a slice. Short, because hover can change it often. */}
            <span data-slot="gapped-donut-value" className="display-3 text-fg tabular-nums">
              <TweenedNumber value={activeSlice ? activeSlice.value : total} format={fmt} duration={220} />
            </span>
            <span className="caption-5 max-w-3/5 truncate text-fg-muted">
              {activeSlice ? `${activeSlice.label} · ${pct.format(activeSlice.share)}` : totalLabel}
            </span>
          </div>
        </div>

        {/* Legend: buttons, so hover and keyboard focus can both highlight a slice. */}
        <ul
          ref={legendRef}
          data-slot="gapped-donut-legend"
          aria-label={`${title}: categories`}
          onKeyDown={onLegendKey}
          className="-mx-2 flex min-w-0 flex-col gap-0.5 self-stretch @md:mx-0 @md:flex-1"
        >
          {slices.map((s) => (
            <li key={s.id}>
              <button
                type="button"
                data-slot="gapped-donut-legend-item"
                data-state={active === s.id ? "active" : active ? "dimmed" : "idle"}
                aria-pressed={pinned === s.id}
                onPointerEnter={() => setPreview(s.id)}
                onPointerLeave={() => setPreview(null)}
                onFocus={() => setPreview(s.id)}
                onBlur={() => setPreview(null)}
                onClick={() => togglePin(s.id)}
                className={cn(
                  "body-6 flex w-full items-center gap-3 rounded-control px-2 py-1.5 text-left outline-none pointer-coarse:min-h-11",
                  "transition-[background-color,opacity,scale] duration-200 ease-standard motion-reduce:transition-none",
                  "hover:bg-tone-neutral-fill focus-visible:ring-2 focus-visible:ring-ring active:scale-[0.98] aria-pressed:bg-tone-neutral-fill",
                  active !== null && active !== s.id && "opacity-50",
                )}
              >
                <Swatch color={s.color} other={s.other} />
                <span className="min-w-0 flex-1 truncate" title={s.label}>
                  {s.label}
                </span>
                <span className="font-mono text-fg-muted tabular-nums">{fmt.format(s.value)}</span>
                <span className="w-12 text-right font-mono text-fg-subtle tabular-nums">{pct.format(s.share)}</span>
              </button>
            </li>
          ))}
        </ul>
      </div>

      <table data-slot="gapped-donut-table" className="sr-only">
        <caption>{title}</caption>
        <thead>
          <tr>
            <th scope="col">Category</th>
            <th scope="col">Value</th>
            <th scope="col">Share</th>
          </tr>
        </thead>
        <tbody>
          {slices.map((s) => (
            <tr key={s.id}>
              <th scope="row">{s.label}</th>
              <td>{fmt.format(s.value)}</td>
              <td>{pct.format(s.share)}</td>
            </tr>
          ))}
        </tbody>
        <tfoot>
          <tr>
            <th scope="row">Total</th>
            <td>{fmt.format(total)}</td>
            <td>{pct.format(1)}</td>
          </tr>
        </tfoot>
      </table>
    </div>
  );
}

/* ─────────────────────────────────────────────────────────────────────────
 * Parts
 * ───────────────────────────────────────────────────────────────────────── */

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

function Swatch({ color, other }: { color: string; other: boolean }) {
  if (other) {
    return (
      <span aria-hidden data-slot="gapped-donut-swatch" className="flex size-3 shrink-0 flex-wrap content-between justify-between p-px">
        {[0, 1, 2, 3].map((i) => (
          <span key={i} className="size-1 rounded-full" style={{ background: color }} />
        ))}
      </span>
    );
  }
  return <span aria-hidden data-slot="gapped-donut-swatch" className="size-3 shrink-0 rounded-full" style={{ background: color }} />;
}
