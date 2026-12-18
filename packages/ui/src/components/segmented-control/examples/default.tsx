"use client";

import { useState } from "react";
import { SegmentedControl } from "../segmented-control";

type Period = "monthly" | "yearly";
type Range = "24h" | "7d" | "30d" | "90d";

const PRICE: Record<Period, { amount: string; note: string }> = {
  monthly: { amount: "$24", note: "per seat, billed each month" },
  yearly: { amount: "$19", note: "per seat, billed once a year" },
};

const REQUESTS: Record<Range, { total: string; errors: string }> = {
  "24h": { total: "1.84M", errors: "0.12%" },
  "7d": { total: "12.6M", errors: "0.09%" },
  "30d": { total: "51.3M", errors: "0.11%" },
  "90d": { total: "148M", errors: "0.14%" },
};

export interface SegmentedControlDefaultProps {
  /** Billing period selected at first render. */
  defaultPeriod?: Period;
}

/** Two controls in a settings card: a two-option billing switch and a four-option time range. */
export default function SegmentedControlDefault({ defaultPeriod = "yearly" }: SegmentedControlDefaultProps) {
  const [period, setPeriod] = useState<Period>(defaultPeriod);
  const [range, setRange] = useState<Range>("7d");
  const price = PRICE[period];
  const stats = REQUESTS[range];

  return (
    <article className="grid w-96 max-w-full gap-5 rounded-card border border-border bg-surface p-5 shadow-card">
      <section className="grid gap-3">
        <div className="flex items-center justify-between gap-3">
          <h3 className="label-mono text-fg-subtle">Team plan</h3>
          <SegmentedControl
            aria-label="Billing period"
            size="sm"
            value={period}
            onValueChange={setPeriod}
            options={[
              { value: "monthly", label: "Monthly" },
              { value: "yearly", label: "Yearly" },
            ]}
          />
        </div>
        <p className="flex items-baseline gap-2">
          <span className="display-2 tabular-nums text-fg">{price.amount}</span>
          <span className="caption-5 text-fg-muted">{price.note}</span>
        </p>
      </section>

      <section className="grid gap-3 border-t border-border pt-5">
        <h3 className="label-mono text-fg-subtle">Edge requests</h3>
        <SegmentedControl
          aria-label="Time range"
          fullWidth
          value={range}
          onValueChange={setRange}
          options={[
            { value: "24h", label: "24h" },
            { value: "7d", label: "7d" },
            { value: "30d", label: "30d" },
            { value: "90d", label: "90d" },
          ]}
        />
        <dl className="grid grid-cols-2 gap-4">
          <div>
            <dt className="caption-5 text-fg-subtle">Requests</dt>
            <dd className="title-3 tabular-nums text-fg">{stats.total}</dd>
          </div>
          <div>
            <dt className="caption-5 text-fg-subtle">Error rate</dt>
            <dd className="title-3 tabular-nums text-fg">{stats.errors}</dd>
          </div>
        </dl>
      </section>
    </article>
  );
}
