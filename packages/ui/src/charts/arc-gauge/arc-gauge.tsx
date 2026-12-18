"use client";

import { cn } from "@helvane/core";
import { type ComponentProps, useEffect, useId, useLayoutEffect, useMemo, useRef } from "react";

/* ─────────────────────────────────────────────────────────────────────────
 * Types
 * ───────────────────────────────────────────────────────────────────────── */

export interface ArcGaugeProps extends Omit<ComponentProps<"div">, "children"> {
  /** The current value. Clamped to `min`…`max` on the arc; the number shows the real value. */
  value: number;
  /** Names the gauge, e.g. "Cache hit rate". */
  label: string;
  /** A line under the value, e.g. "of requests, last 24 hours". */
  caption?: string;
  /** Start of the scale. Default 0. */
  min?: number;
  /** End of the scale. Default 100. */
  max?: number;
  /** Gapped segments in the arc, 1 to 24. Default 5. */
  segments?: number;
  /** `Intl.NumberFormat` options for the centre value. */
  format?: Intl.NumberFormatOptions;
  /** BCP 47 locale for number formatting. Default "en-US", fixed so the server and the browser render the same text. */
  locale?: string;
  /** Width in px. The gauge never grows wider than its container. Default 240. */
  size?: number;
  /** Arc thickness in px. Default 12. */
  thickness?: number;
  /** Space between segments in px. Default 4. */
  gap?: number;
  /** Shows the `min` and `max` values under the arc ends. Default true. */
  showRange?: boolean;
}

/** Tween length for a value change, in ms. */
const TWEEN_MS = 600;
/** Close to `ease-standard`: fast start, long settle. */
const ease = (t: number) => 1 - (1 - t) ** 4;

const useIsoLayoutEffect = typeof window === "undefined" ? useEffect : useLayoutEffect;

/* ─────────────────────────────────────────────────────────────────────────
 * ArcGauge
 * ───────────────────────────────────────────────────────────────────────── */

export function ArcGauge({
  value,
  label,
  caption,
  min = 0,
  max = 100,
  segments = 5,
  format,
  locale = "en-US",
  size = 240,
  thickness = 12,
  gap = 4,
  showRange = true,
  className,
  ...props
}: ArcGaugeProps) {
  const rawId = useId();
  const id = rawId.replace(/[^a-zA-Z0-9_-]/g, "");
  const fmt = useMemo(() => new Intl.NumberFormat(locale, format), [locale, format]);

  const fillRef = useRef<SVGPathElement>(null);
  const needleRef = useRef<SVGGElement>(null);
  const valueRef = useRef<HTMLSpanElement>(null);
  /** The value on screen right now. A new tween starts from here, so changes can interrupt each other. */
  const shown = useRef(value);

  const span = max - min || 1;
  const fraction = (v: number) => Math.min(1, Math.max(0, (v - min) / span));

  // Geometry. The needle reaches 3px past the ring on both sides, so the radius leaves room for it.
  const over = 3;
  const c = size / 2;
  const r = c - thickness / 2 - over;
  const height = c + thickness / 2;
  const n = Math.min(24, Math.max(1, Math.round(segments)));
  const at = (a: number) => `${(c + r * Math.cos(a)).toFixed(2)} ${(c + r * Math.sin(a)).toFixed(2)}`;
  const cap = thickness / 2 / r;
  const arcs = Array.from({ length: n }, (_, i) => {
    // Round caps reach half the thickness past each end, so trim that, plus half the gap between segments.
    const a0 = Math.PI + (i * Math.PI) / n + cap + (i === 0 ? 0 : gap / 2 / r);
    const a1 = Math.PI + ((i + 1) * Math.PI) / n - cap - (i === n - 1 ? 0 : gap / 2 / r);
    return a1 > a0 ? `M${at(a0)}A${r} ${r} 0 0 1 ${at(a1)}` : "";
  }).join("");
  const sweep = `M${at(Math.PI)}A${r} ${r} 0 0 1 ${at(Math.PI * 2)}`;

  // Draw one frame straight to the DOM: no React state in the frame loop.
  const paint = (v: number) => {
    const f = fraction(v);
    // stroke-dashoffset is a paint property, not a transform: an arc cannot grow along its path with transform alone.
    fillRef.current?.setAttribute("stroke-dashoffset", String(1 - f));
    needleRef.current?.setAttribute("transform", `rotate(${(f * 180).toFixed(2)} ${c} ${c})`);
    const text = valueRef.current?.firstChild;
    if (text) text.nodeValue = fmt.format(v);
  };

  useIsoLayoutEffect(() => {
    const from = shown.current;
    if (from === value) {
      paint(value);
      return;
    }
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      shown.current = value;
      paint(value);
      return;
    }
    // Keep whole numbers whole while the number rolls.
    const whole = Number.isInteger(from) && Number.isInteger(value);
    const start = performance.now();
    let frame = 0;
    paint(from);
    const tick = (now: number) => {
      const t = Math.min(1, (now - start) / TWEEN_MS);
      const v = from + (value - from) * ease(t);
      shown.current = t === 1 ? value : whole ? Math.round(v) : v;
      paint(shown.current);
      if (t < 1) frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
    // `paint` reads only refs and stable values for one render.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [value, min, max, fmt, c]);

  const f = fraction(value);

  return (
    <div
      data-slot="arc-gauge"
      role="meter"
      aria-label={label}
      aria-valuemin={min}
      aria-valuemax={max}
      aria-valuenow={Math.min(max, Math.max(min, value))}
      aria-valuetext={`${fmt.format(value)}${caption ? ` ${caption}` : ""}`}
      className={cn("flex w-full min-w-0 flex-col items-center gap-3", className)}
      style={{ maxWidth: size }}
      {...props}
    >
      <p data-slot="arc-gauge-label" className="title-4 self-start">
        {label}
      </p>

      <div className="relative w-full" style={{ aspectRatio: `${size} / ${height}` }}>
        <svg aria-hidden viewBox={`0 0 ${size} ${height}`} className="absolute inset-0 block size-full overflow-visible">
          <defs>
            <mask id={`${id}-mask`} maskUnits="userSpaceOnUse" x={0} y={0} width={size} height={height + thickness}>
              <path d={arcs} fill="none" stroke="white" strokeWidth={thickness} strokeLinecap="round" />
            </mask>
          </defs>
          <path data-slot="arc-gauge-track" d={arcs} fill="none" stroke="var(--hv-color-fg-faint)" strokeWidth={thickness} strokeLinecap="round" />
          {/* One continuous sweep, cut into segments by the mask. */}
          <path
            ref={fillRef}
            data-slot="arc-gauge-fill"
            d={sweep}
            fill="none"
            stroke="var(--hv-color-accent)"
            strokeWidth={thickness + 2}
            pathLength={1}
            strokeDasharray="1 1"
            strokeDashoffset={1 - f}
            mask={`url(#${id}-mask)`}
          />
          {/* Needle: a hairline across the ring at the value. Drawn at the start, then rotated. */}
          <g ref={needleRef} data-slot="arc-gauge-needle" transform={`rotate(${(f * 180).toFixed(2)} ${c} ${c})`}>
            <line
              x1={c - r - thickness / 2 - over}
              x2={c - r + thickness / 2 + over}
              y1={c}
              y2={c}
              stroke="var(--hv-color-fg)"
              strokeWidth={2}
              strokeLinecap="round"
            />
          </g>
        </svg>
        <div data-slot="arc-gauge-center" aria-hidden className="absolute inset-x-0 bottom-0 flex flex-col items-center text-center">
          <span ref={valueRef} data-slot="arc-gauge-value" className="display-2 text-fg tabular-nums">
            {fmt.format(value)}
          </span>
        </div>
      </div>

      {showRange && (
        <p aria-hidden data-slot="arc-gauge-range" className="-mt-1 flex w-full justify-between font-mono caption-5 text-fg-subtle tabular-nums">
          <span>{fmt.format(min)}</span>
          <span>{fmt.format(max)}</span>
        </p>
      )}
      {caption && (
        <p data-slot="arc-gauge-caption" aria-hidden className="caption-5 text-center text-fg-muted text-pretty">
          {caption}
        </p>
      )}
    </div>
  );
}
