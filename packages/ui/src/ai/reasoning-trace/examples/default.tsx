"use client";

import { useEffect, useState } from "react";
import { ReasoningTrace, type ReasoningStep, type ReasoningTraceProps } from "../reasoning-trace";

/** A coding agent working out why invoice totals are off by one yen. */
export const steps: ReasoningStep[] = [
  {
    id: "read-report",
    title: "Read the bug report",
    detail: "Totals on yen invoices are one unit lower than the sum the customer sees on the order page.",
  },
  {
    id: "find-rounding",
    title: "Find where totals are rounded",
    detail: "invoiceTotal() rounds every line, then adds them up. The order page rounds once at the end.",
  },
  {
    id: "check-currencies",
    title: "Check which currencies are affected",
    detail: "Only currencies with no minor unit drift: JPY and KRW. Cents hide the error for the others.",
  },
  {
    id: "plan-fix",
    title: "Plan the fix",
    detail: "Sum in minor units and round once per invoice. Keep per-line rounding for the PDF preview only.",
  },
  {
    id: "plan-tests",
    title: "Decide what to test",
    detail: "Add yen and won fixtures with three lines that each round down, so the old code fails.",
  },
];

/** How long each step stays active in the demo, in ms. */
const STEP_MS = [1400, 1800, 1600, 2000, 1500];

/**
 * Streams the steps: each one arrives as the active step, then the next one
 * follows. When the last finishes, the trace collapses to its summary.
 */
export default function ReasoningTraceDefault(props: Partial<ReasoningTraceProps>) {
  const [count, setCount] = useState(0);
  const [finished, setFinished] = useState(false);
  const [open, setOpen] = useState(true);
  const [seconds, setSeconds] = useState(0);

  useEffect(() => {
    const started = Date.now();
    const timers: ReturnType<typeof setTimeout>[] = [];
    let at = 500;
    steps.forEach((_, i) => {
      timers.push(setTimeout(() => setCount(i + 1), at));
      at += STEP_MS[i] ?? 1500;
    });
    timers.push(
      setTimeout(() => {
        setFinished(true);
        setSeconds((Date.now() - started) / 1000);
      }, at),
    );
    timers.push(setTimeout(() => setOpen(false), at + 1200));
    return () => timers.forEach(clearTimeout);
  }, []);

  return (
    <ReasoningTrace
      steps={steps.slice(0, Math.max(count, 1))}
      activeIndex={finished ? undefined : Math.max(count - 1, 0)}
      duration={seconds}
      open={open}
      onOpenChange={setOpen}
      {...props}
    />
  );
}
