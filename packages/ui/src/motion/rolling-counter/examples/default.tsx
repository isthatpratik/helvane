"use client";

import { useEffect, useState } from "react";
import { RollingCounter } from "../rolling-counter";

export interface RollingCounterValues {
  /** Revenue today, in dollars. */
  revenue: number;
  /** Requests per second at the edge. */
  requests: number;
  /** Checkout conversion, as a fraction (0.042 = 4.2%). */
  conversion: number;
  /** Change in signups since yesterday. */
  signups: number;
}

export const START_VALUES: RollingCounterValues = { revenue: 48_216.4, requests: 9_840, conversion: 0.0418, signups: 37 };

/** A small, believable step from one reading to the next. */
export function nextValues(v: RollingCounterValues): RollingCounterValues {
  const wiggle = (n: number, spread: number) => n + (Math.random() - 0.4) * spread;
  return {
    revenue: Math.round(wiggle(v.revenue, 400) * 100) / 100,
    requests: Math.max(0, Math.round(wiggle(v.requests, 900))),
    conversion: Math.min(0.2, Math.max(0, Math.round(wiggle(v.conversion, 0.004) * 1000) / 1000)),
    signups: Math.round(wiggle(v.signups, 12)),
  };
}

export interface RollingCounterDefaultProps {
  /** Values to show. Leave them out and the demo updates by itself every 2.4 s. */
  values?: RollingCounterValues;
  /** Roll time per digit, in ms. */
  duration?: number;
}

export default function RollingCounterDefault({ values, duration }: RollingCounterDefaultProps) {
  const [own, setOwn] = useState(START_VALUES);

  useEffect(() => {
    if (values) return;
    const id = setInterval(() => setOwn(nextValues), 2400);
    return () => clearInterval(id);
  }, [values]);

  const v = values ?? own;

  return (
    <article className="w-96 max-w-full rounded-card border border-border bg-surface p-5 shadow-card">
      <header className="flex items-center justify-between">
        <span className="label-mono text-fg-subtle">Revenue today</span>
        <span className="label-mono flex items-center gap-1.5 text-accent-fg">
          <span aria-hidden className="size-1.5 rounded-full bg-accent" />
          Live
        </span>
      </header>

      <RollingCounter
        value={v.revenue}
        format={{ style: "currency", currency: "USD" }}
        duration={duration}
        className="display-2 mt-3 text-fg"
      />

      <dl className="mt-5 grid grid-cols-3 gap-4 border-t border-border pt-4">
        <Stat label="Requests">
          <RollingCounter value={v.requests} format={{ notation: "compact", maximumFractionDigits: 1 }} suffix="/s" duration={duration} />
        </Stat>
        <Stat label="Conversion">
          <RollingCounter value={v.conversion} format={{ style: "percent", minimumFractionDigits: 1 }} duration={duration} />
        </Stat>
        <Stat label="Signups vs. yesterday">
          <RollingCounter
            value={v.signups}
            format={{ signDisplay: "exceptZero" }}
            duration={duration}
            className={v.signups < 0 ? "text-tone-danger-fg" : "text-tone-success-fg"}
          />
        </Stat>
      </dl>
    </article>
  );
}

function Stat({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="min-w-0">
      <dt className="caption-5 truncate text-fg-subtle">{label}</dt>
      <dd className="title-3 mt-1 text-fg">{children}</dd>
    </div>
  );
}
