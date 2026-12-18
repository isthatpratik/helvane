"use client";

import { RouteGrid, type RouteGridProps } from "@helvane/ui/motion/route-grid";

const STATS = [
  { label: "Events routed", value: "18.4M" },
  { label: "p95 delivery", value: "212 ms" },
  { label: "Regions", value: "9" },
];

/** An event-routing panel with Route Grid behind it. Pass `grid` to try other settings. */
export default function RouteGridPanel({ grid }: { grid?: Partial<RouteGridProps> }) {
  return (
    <RouteGrid
      interactive
      {...grid}
      className="w-full max-w-3xl rounded-overlay border border-border bg-bg shadow-card"
    >
      <div className="flex min-h-96 flex-col justify-between gap-12 p-8 sm:p-10">
        <div className="flex items-center gap-2">
          <span className="relative flex size-1.5" aria-hidden>
            <span className="absolute inset-0 animate-breathe-ring rounded-full bg-accent motion-reduce:hidden" />
            <span className="relative size-1.5 rounded-full bg-accent" />
          </span>
          <span className="label-mono text-fg-muted">Relay · All systems normal</span>
        </div>
        <div className="max-w-md">
          <h2 className="display-2 text-fg">
            Every webhook, delivered once.
            <span className="text-fg-muted"> Retried until it lands.</span>
          </h2>
        </div>
        <dl className="grid grid-cols-3 gap-px overflow-hidden rounded-container border border-border bg-border">
          {STATS.map((s) => (
            <div key={s.label} className="bg-surface px-4 py-3">
              <dt className="caption-5 text-fg-subtle">{s.label}</dt>
              <dd className="title-3 mt-1 tabular-nums text-fg">{s.value}</dd>
            </div>
          ))}
        </dl>
      </div>
    </RouteGrid>
  );
}
