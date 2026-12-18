"use client";

import { useState } from "react";
import { ArcGauge, type ArcGaugeProps } from "../arc-gauge";

/** Cache hit rate for the edge network over four time ranges. */
const RANGES = [
  { id: "1h", label: "1 hour", value: 0.947 },
  { id: "24h", label: "24 hours", value: 0.912 },
  { id: "7d", label: "7 days", value: 0.868 },
  { id: "30d", label: "30 days", value: 0.731 },
] as const;

export default function ArcGaugeDefault(props: Partial<ArcGaugeProps>) {
  const [range, setRange] = useState<(typeof RANGES)[number]["id"]>("24h");
  const current = RANGES.find((r) => r.id === range) ?? RANGES[1];

  return (
    <div className="flex w-full flex-col items-center gap-5">
      <ArcGauge
        value={current.value}
        min={0}
        max={1}
        label="Cache hit rate"
        caption={`of edge requests, last ${current.label}`}
        format={{ style: "percent", maximumFractionDigits: 1, minimumFractionDigits: 1 }}
        {...props}
      />
      <div role="group" aria-label="Time range" className="flex gap-1 rounded-container bg-tone-neutral-fill p-1">
        {RANGES.map((r) => (
          <button
            key={r.id}
            type="button"
            aria-pressed={r.id === range}
            onClick={() => setRange(r.id)}
            className="caption-4 relative h-7 rounded-control after:absolute after:inset-x-0 after:-inset-y-1.5 pointer-coarse:after:hidden px-2.5 text-fg-muted outline-none transition-[background-color,color,scale] duration-200 ease-standard hover:text-fg focus-visible:ring-2 focus-visible:ring-ring active:scale-[0.96] aria-pressed:bg-surface aria-pressed:text-fg aria-pressed:shadow-card pointer-coarse:h-11 pointer-coarse:px-3.5 motion-reduce:transition-none"
          >
            {r.id}
          </button>
        ))}
      </div>
    </div>
  );
}
