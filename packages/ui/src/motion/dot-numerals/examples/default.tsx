"use client";

import { useEffect, useState } from "react";
import { DotNumerals } from "../dot-numerals";

export interface DotNumeralsReading {
  /** Jobs waiting in the build queue. */
  queued: number;
  /** Median wait before a job starts, in seconds. */
  waitSeconds: number;
  /** Share of runners in use, 0 to 1. */
  load: number;
}

export const START_READING: DotNumeralsReading = { queued: 1284, waitSeconds: 95, load: 0.72 };

/** A small, believable step from one reading to the next. */
export function nextReading(r: DotNumeralsReading): DotNumeralsReading {
  const wiggle = (n: number, spread: number) => n + (Math.random() - 0.45) * spread;
  return {
    queued: Math.max(0, Math.round(wiggle(r.queued, 260))),
    waitSeconds: Math.min(599, Math.max(5, Math.round(wiggle(r.waitSeconds, 40)))),
    load: Math.min(0.99, Math.max(0.2, Math.round(wiggle(r.load, 0.12) * 100) / 100)),
  };
}

/** 95 → "1:35". */
function clock(seconds: number) {
  return `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, "0")}`;
}

export interface DotNumeralsDefaultProps {
  /** Reading to show. Leave it out and the demo updates by itself every 2.6 s. */
  reading?: DotNumeralsReading;
}

export default function DotNumeralsDefault({ reading }: DotNumeralsDefaultProps) {
  const [own, setOwn] = useState(START_READING);

  useEffect(() => {
    if (reading) return;
    const id = setInterval(() => setOwn(nextReading), 2600);
    return () => clearInterval(id);
  }, [reading]);

  const r = reading ?? own;

  return (
    <article className="w-96 max-w-full rounded-card border border-border bg-surface p-5 shadow-card">
      <header className="flex items-center justify-between">
        <span className="label-mono text-fg-subtle">Build queue</span>
        <span className="label-mono flex items-center gap-1.5 text-accent-fg">
          <span aria-hidden className="size-1.5 rounded-full bg-accent" />
          Live
        </span>
      </header>

      <div className="mt-5 flex items-end justify-between gap-4">
        <DotNumerals value={r.queued} minChars={5} size="lg" className="text-fg" />
        <span className="caption-5 pb-0.5 text-fg-muted">jobs waiting</span>
      </div>

      <dl className="mt-5 grid grid-cols-2 gap-4 border-t border-border pt-4">
        <div className="grid gap-2">
          <dt className="caption-5 text-fg-subtle">Median wait</dt>
          <dd>
            <DotNumerals value={clock(r.waitSeconds)} size="sm" className="text-fg" />
          </dd>
        </div>
        <div className="grid gap-2">
          <dt className="caption-5 text-fg-subtle">Runner load</dt>
          <dd>
            <DotNumerals
              value={r.load}
              format={{ style: "percent" }}
              minChars={3}
              size="sm"
              className={r.load > 0.85 ? "text-tone-warning-fg" : "text-accent-fg"}
            />
          </dd>
        </div>
      </dl>
    </article>
  );
}
