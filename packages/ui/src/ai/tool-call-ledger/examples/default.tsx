"use client";

import { useEffect, useState } from "react";
import { type ToolCall, ToolCallLedger, type ToolCallLedgerProps } from "../tool-call-ledger";

type ScriptedCall = Omit<ToolCall, "status" | "startedAt"> & { durationMs: number; fails?: boolean };

/** A coding agent fixing a rounding bug in invoice totals. */
export const script: ScriptedCall[] = [
  {
    id: "read",
    tool: "read_file",
    args: "src/billing/totals.ts",
    durationMs: 320,
    output: "export function invoiceTotal(lines: Line[]) {\n  return lines.reduce((sum, l) => sum + roundLine(l), 0);\n}",
  },
  {
    id: "grep",
    tool: "search",
    args: '"roundLine(" in src/',
    durationMs: 540,
    output: "src/billing/totals.ts:12\nsrc/billing/credit-notes.ts:38\nsrc/billing/preview.ts:9",
  },
  {
    id: "edit-totals",
    tool: "edit_file",
    args: "src/billing/totals.ts",
    durationMs: 810,
    output: "+12 −7 · Round once per invoice, using the currency's minor unit.",
  },
  {
    id: "test-1",
    tool: "run_tests",
    args: "pnpm test billing",
    durationMs: 2600,
    fails: true,
    output:
      "FAIL  totals.test.ts › rounds yen per invoice\n  Expected: 1003\n  Received: 1002\n\n23 passed, 1 failed",
  },
  {
    id: "edit-test",
    tool: "edit_file",
    args: "src/billing/totals.test.ts",
    durationMs: 620,
    output: "+4 −2 · The fixture used a per-line total. It now expects one rounding step.",
  },
  {
    id: "test-2",
    tool: "run_tests",
    args: "pnpm test billing",
    durationMs: 2140,
    output: "PASS  totals.test.ts\nPASS  credit-notes.test.ts\n\n24 passed",
  },
];

/** Plays the script: each call runs for its duration, then the next one starts. */
export function useScriptedCalls(steps: ScriptedCall[], gap = 450) {
  const [calls, setCalls] = useState<ToolCall[]>([]);

  useEffect(() => {
    const timers: ReturnType<typeof setTimeout>[] = [];
    let at = 600;
    steps.forEach((step, i) => {
      const { fails, ...call } = step;
      const next = steps[i + 1];
      timers.push(
        setTimeout(() => {
          setCalls((prev) => {
            const started: ToolCall = { ...call, output: undefined, status: "running", startedAt: Date.now() };
            const list = prev.some((c) => c.id === call.id)
              ? prev.map((c) => (c.id === call.id ? started : c))
              : [...prev, started];
            // Show the next call as queued while this one runs.
            if (!next) return list;
            const { fails: _, ...queued } = next;
            return [...list, { ...queued, output: undefined, status: "queued" }];
          });
        }, at),
      );
      at += step.durationMs;
      timers.push(
        setTimeout(() => {
          setCalls((prev) => prev.map((c) => (c.id === call.id ? { ...c, output: call.output, status: fails ? "failed" : "done" } : c)));
        }, at),
      );
      at += gap;
    });
    return () => timers.forEach(clearTimeout);
  }, [steps, gap]);

  return calls;
}

export default function ToolCallLedgerDefault(props: Partial<ToolCallLedgerProps>) {
  const calls = useScriptedCalls(script);
  return <ToolCallLedger calls={calls} label="Tool calls" {...props} />;
}
