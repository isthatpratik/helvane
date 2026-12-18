"use client";

import { useEffect, useState } from "react";
import { PhaseTicker, type PhaseTickerProps } from "../phase-ticker";

export const phases = ["Plan the change", "Edit 4 files", "Run billing tests", "Review the diff", "Open a pull request"];

/** How long each phase runs in the demo, in ms. */
const PHASE_MS = [2200, 3400, 4200, 2600, 1800];

/** A live task that moves through its phases, plus a task that failed. */
export default function PhaseTickerDefault(props: Partial<PhaseTickerProps>) {
  const [current, setCurrent] = useState(0);
  const [done, setDone] = useState(false);
  const [startedAt, setStartedAt] = useState<number>();
  const [elapsed, setElapsed] = useState<number>();

  useEffect(() => {
    const start = Date.now();
    setStartedAt(start);
    const timers: ReturnType<typeof setTimeout>[] = [];
    let at = 0;
    PHASE_MS.forEach((ms, i) => {
      at += ms;
      timers.push(
        setTimeout(() => {
          if (i === PHASE_MS.length - 1) {
            setDone(true);
            setElapsed(Date.now() - start);
          } else setCurrent(i + 1);
        }, at),
      );
    });
    return () => timers.forEach(clearTimeout);
  }, []);

  return (
    <div className="flex w-full max-w-120 flex-col gap-10">
      <PhaseTicker
        label="Fix invoice rounding"
        phases={phases}
        current={current}
        status={done ? "done" : "running"}
        startedAt={startedAt}
        elapsed={elapsed}
        {...props}
      />
      <PhaseTicker
        label="Upgrade the queue client"
        phases={["Plan the upgrade", "Bump 3 packages", "Run worker tests", "Open a pull request"]}
        current={2}
        status="failed"
        elapsed={194_000}
      />
    </div>
  );
}
