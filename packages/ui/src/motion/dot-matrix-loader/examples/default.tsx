"use client";

import { DotMatrixLoader, type DotMatrixLoaderProps, type DotPatternName } from "../dot-matrix-loader";

const ROWS: { pattern: DotPatternName; title: string; detail: string }[] = [
  { pattern: "thinking", title: "Patch is reading the stack trace", detail: "checkout-safari · step 2 of 4" },
  { pattern: "sweep", title: "Building dpl_7Hq2xKcN4m", detail: "fra1 · 41 s" },
  { pattern: "scan", title: "Indexing 12,480 documents", detail: "workspace acme-eu" },
  { pattern: "pulse", title: "Waiting for the payment webhook", detail: "evt_3Qm9vR2x · retry 2" },
  { pattern: "spiral", title: "Syncing invoices from Stripe", detail: "Nov 2026 · 318 of 1,204" },
];

export type DotMatrixLoaderDefaultProps = Pick<DotMatrixLoaderProps, "pattern" | "size" | "speed">;

/** One large loader driven by the props, then a list where each row shows a built-in pattern. */
export default function DotMatrixLoaderDefault({ pattern = "thinking", size = 5, speed = 1 }: DotMatrixLoaderDefaultProps) {
  return (
    <div className="grid w-96 max-w-full gap-4">
      <div className="grid place-items-center rounded-card border border-border bg-surface py-12 shadow-card">
        <DotMatrixLoader pattern={pattern} size={size} speed={speed} scale="lg" label="Agent is thinking" className="text-accent-fg" />
      </div>

      <ul className="divide-y divide-border rounded-card border border-border bg-surface shadow-card">
        {ROWS.map((row) => (
          <li key={row.pattern} className="flex items-center gap-3 px-4 py-3">
            <DotMatrixLoader pattern={row.pattern} size={4} scale="sm" label={row.title} className="text-fg-muted" />
            <div className="min-w-0">
              <p className="title-4 truncate text-fg">{row.title}</p>
              <p className="caption-5 truncate font-mono text-fg-subtle">{row.detail}</p>
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}
